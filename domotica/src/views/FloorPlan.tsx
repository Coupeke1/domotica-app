import React, {useState} from 'react';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Switch} from '@/components/ui/switch';
import {Skeleton} from '@/components/ui/skeleton';
import {Dialog, DialogContent, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Layers} from 'lucide-react';
import {useFloors} from '@/hooks/floors/useFloor.tsx';
import {useRooms} from '@/hooks/rooms/useRoom.tsx';
import {useControls, useCreateControl, useUpdateControl} from '@/hooks/controls/useControls.tsx';
import {useControlFormStore} from '@/hooks/controls/useControlForm.tsx';
import {ControlFormDialog, type ControlFormValues} from '@/components/controls/ControlFormDialog.tsx';
import {DebouncedSlider} from '@/components/DebouncedSlider';
import type {Control} from '@/types';
import {toast} from 'sonner';
import {
    clampIntPercent,
    computeDoorlockOffset,
    getDefaultValuesForType,
    getDeviceIcon,
    mapFormValuesToControlValue,
    setAllHeatings,
    toggleAllLightsInRoom
} from "@/components/controls/controlUtils.tsx";

export const FloorPlan = () => {
    const {data: floors = [], isLoading: isLoadingFloor, error: errorFloor} = useFloors();
    const {data: rooms = [], isLoading: isLoadingRooms} = useRooms();
    const {data: controls = [], isLoading: isLoadingControls, error: errorControls} = useControls();
    const createControl = useCreateControl();
    const updateControl = useUpdateControl();

    const {
        isCreateOpen: isControlCreateOpen,
        isEditOpen: isControlEditOpen,
        editingControl,
        closeCreate: closeControlCreate,
        closeEdit: closeControlEdit,
        openCreate: openControlCreate,
        openEdit: openControlEdit
    } = useControlFormStore();

    const [selectedFloor, setSelectedFloor] = useState(1);
    const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
    const [isEditingMode, setIsEditingMode] = useState(false);
    const [tempCreatePos, setTempCreatePos] = useState<{ x: number; y: number; room: number } | null>(null);

    const currentRooms = rooms.filter(room => room.floor === selectedFloor);

    const controlsByRoom = controls.reduce((grouped, control) => {
        if (!grouped[control.room]) grouped[control.room] = [];
        grouped[control.room].push(control);
        return grouped;
    }, {} as Record<number, Control[]>);

    const getControlStatus = (control: Control): boolean => {
        const value = control.value as any;
        switch (control.type) {
            case 'light':
                return value?.on_off;
            case 'doorlock':
                return !value?.locked;
            case 'heating':
                return value?.temperature > 16;
            case 'audio':
                return value?.volume > 0;
            default:
                return false;
        }
    };

    const handleCreateControl = (data: ControlFormValues) => {
        if (!tempCreatePos && !data.room) {
            toast.error('Geen positie geselecteerd.');
            return;
        }
        const room = data.room ?? tempCreatePos!.room;

        if ((data.type === 'heating' || data.type === 'audio' || data.type === 'doorlock') &&
            controls.some(c => c.room === room && c.type === data.type)) {
            toast.error(
                data.type === 'heating' ? 'Er is al een verwarming in deze kamer.' :
                    data.type === 'audio' ? 'Er is al audio in deze kamer.' :
                        'Er is al een deurslot in deze kamer.'
            );
            return;
        }

        const {defaultValue, value} = mapFormValuesToControlValue(data);
        const x = clampIntPercent(Number(data.x ?? tempCreatePos?.x ?? 50));
        const y = clampIntPercent(Number(data.y ?? tempCreatePos?.y ?? 50));

        createControl.mutate({
            name: data.name,
            type: data.type,
            upcCode: data.upcCode,
            defaultValue,
            value,
            room,
            x,
            y,
            description: data.description,
        }, {
            onSuccess: () => {
                closeControlCreate();
                setTempCreatePos(null);
            }
        });
    };

    const handleUpdateControl = (data: ControlFormValues) => {
        if (!editingControl) return;
        const {defaultValue, value} = mapFormValuesToControlValue(data);
        const x = clampIntPercent(Number(data.x ?? editingControl.x ?? 50));
        const y = clampIntPercent(Number(data.y ?? editingControl.y ?? 50));

        updateControl.mutate({
            id: editingControl.id,
            name: data.name,
            type: data.type,
            upcCode: data.upcCode,
            defaultValue,
            value,
            room: data.room,
            x,
            y,
            description: data.description,
        }, {onSuccess: closeControlEdit});
    };

    const handleRoomClick = (e: React.MouseEvent, room: any) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = ((e.clientX - rect.left) / rect.width) * 100;
        const clickY = ((e.clientY - rect.top) / rect.height) * 100;

        if (isEditingMode) {
            setTempCreatePos({x: clampIntPercent(clickX), y: clampIntPercent(clickY), room: room.id});
            openControlCreate();
        } else {
            setSelectedRoom(prev => prev === room.id ? null : room.id);
        }
    };

    const handleDoubleClick = (e: React.MouseEvent, room: any) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = ((e.clientX - rect.left) / rect.width) * 100;
        const clickY = ((e.clientY - rect.top) / rect.height) * 100;

        setTempCreatePos({x: clampIntPercent(clickX), y: clampIntPercent(clickY), room: room.id});
        openControlCreate();
    };

    const handleSliderChange = (control: Control, newValue: number) => {
        let updatedValue: any;

        if (control.type === 'light') {
            const current = control.value as any;
            updatedValue = {...current, brightness: newValue};
        } else if (control.type === 'heating') {
            updatedValue = {temperature: newValue};
        } else if (control.type === 'audio') {
            const current = control.value as any;
            updatedValue = {...current, volume: newValue};
        } else return;

        updateControl.mutate({...control, value: updatedValue});
    };

    const handleToggleControl = (control: Control) => {
        let newValue: any;
        const value = control.value as any;

        switch (control.type) {
            case 'light':
                newValue = {...value, on_off: !value.on_off};
                break;
            case 'doorlock':
                newValue = {locked: !value.locked};
                break;
            case 'heating':
                newValue = {temperature: value.temperature > 16 ? 16 : 20};
                break;
            case 'audio':
                newValue = {...value, volume: value.volume > 0 ? 0 : 10};
                break;
            default:
                return;
        }

        updateControl.mutate({...control, value: newValue});
    };

    if (errorFloor || errorControls) {
        return (
            <div className="p-6 text-center">
                <p className="text-red-600">Er is een fout opgetreden bij het laden.</p>
                <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
                    Opnieuw proberen
                </Button>
            </div>
        );
    }

    if (isLoadingFloor || isLoadingControls || isLoadingRooms) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-8 w-32"/>
                <Skeleton className="h-64 w-full rounded-lg"/>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Plattegrond</h2>
                    <p className="text-muted-foreground">Beheer je apparaten op een interactieve plattegrond</p>
                </div>
                <div className="flex items-center gap-3">
                    <Layers className="w-4 h-4 text-muted-foreground"/>
                    <Select value={String(selectedFloor)} onValueChange={v => setSelectedFloor(Number(v))}>
                        <SelectTrigger className="w-48">
                            <SelectValue/>
                        </SelectTrigger>
                        <SelectContent>
                            {floors.map(floor => (
                                <SelectItem key={floor.id} value={String(floor.id)}>{floor.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        variant={isEditingMode ? 'destructive' : 'default'}
                        onClick={() => setIsEditingMode(prev => !prev)}
                    >
                        {isEditingMode ? 'Add Controls Mode' : 'Select Rooms Mode'}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>{floors.find(f => f.id === selectedFloor)?.name || 'Floor Plan'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div
                                className="relative h-96 rounded-lg border-2 border-dashed border-border bg-background">
                                {currentRooms.map(room => {
                                    const roomControls = controlsByRoom[room.id] ?? [];
                                    const doorLocksInRoom = roomControls.filter(c => c.type === 'doorlock');

                                    return (
                                        <div
                                            key={room.id}
                                            className={`absolute border-2 rounded cursor-pointer transition-all overflow-visible ${
                                                selectedRoom === room.id
                                                    ? 'border-primary bg-primary/10'
                                                    : 'border-border bg-card hover:bg-accent/5'
                                            }`}
                                            style={{
                                                left: `${room.x}%`,
                                                top: `${room.y}%`,
                                                width: `${room.width}%`,
                                                height: `${room.height}%`
                                            }}
                                            onClick={e => handleRoomClick(e, room)}
                                            onDoubleClick={e => handleDoubleClick(e, room)}
                                        >
                                            <div className="relative w-full h-full">
                                                <div className="absolute top-1 left-1 z-10">
                                                    <p className="text-xs font-medium bg-background/80 px-1 rounded">{room.name}</p>
                                                </div>

                                                <div className="absolute inset-0">
                                                    {roomControls.map(control => {
                                                        const Icon = getDeviceIcon(control.type);
                                                        let renderX: number, renderY: number, transform: string;

                                                        if (control.type === 'doorlock') {
                                                            const pos = computeDoorlockOffset(control, doorLocksInRoom);
                                                            renderX = pos.x;
                                                            renderY = pos.y;
                                                            transform = pos.transform;
                                                        } else {
                                                            renderX = clampIntPercent(control.x);
                                                            renderY = clampIntPercent(control.y);
                                                            transform = 'translate(-50%, -50%)';
                                                        }

                                                        return (
                                                            <div
                                                                key={control.id}
                                                                style={{
                                                                    position: 'absolute',
                                                                    left: `${renderX}%`,
                                                                    top: `${renderY}%`,
                                                                    transform,
                                                                    zIndex: control.type === 'doorlock' ? 50 : 30
                                                                }}
                                                                className="flex items-center justify-center"
                                                                onClick={e => {
                                                                    e.stopPropagation();
                                                                    openControlEdit(control);
                                                                }}
                                                            >
                                                                <div
                                                                    className="w-6 h-6 flex items-center justify-center rounded-full bg-background shadow-sm border border-border">
                                                                    <Icon
                                                                        className={`w-4 h-4 ${
                                                                            getControlStatus(control)
                                                                                ? 'text-green-600'
                                                                                : 'text-muted-foreground'
                                                                        }`}
                                                                    />
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    {selectedRoom ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{currentRooms.find(r => r.id === selectedRoom)?.name}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={() => toggleAllLightsInRoom(controls, selectedRoom, updateControl)}>
                                            Alle lampen aan/uit
                                        </Button>
                                        <Button onClick={() => setAllHeatings(controls, 20, updateControl)}>
                                            Verwarming naar 20°C
                                        </Button>
                                    </div>

                                    {controlsByRoom[selectedRoom]?.map(control => {
                                        const Icon = getDeviceIcon(control.type);
                                        const value = control.value as any;

                                        return (
                                            <div key={control.id} className="p-3 border rounded-lg bg-card">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className="w-4 h-4 text-muted-foreground"/>
                                                        <span className="text-sm font-medium">{control.name}</span>
                                                    </div>
                                                    <Switch
                                                        checked={getControlStatus(control)}
                                                        onCheckedChange={() => handleToggleControl(control)}
                                                    />
                                                </div>

                                                {control.type === 'light' && (
                                                    <DebouncedSlider
                                                        value={value.brightness}
                                                        onValueChange={(newValue) => handleSliderChange(control, newValue)}
                                                        max={100}
                                                        step={1}
                                                        label={`Helderheid: ${value.brightness}%`}
                                                    />
                                                )}

                                                {control.type === 'heating' && (
                                                    <DebouncedSlider
                                                        value={value.temperature}
                                                        onValueChange={(newValue) => handleSliderChange(control, newValue)}
                                                        min={10}
                                                        max={30}
                                                        step={0.5}
                                                        label={`Temperatuur: ${value.temperature}°C`}
                                                    />
                                                )}

                                                {control.type === 'audio' && (
                                                    <DebouncedSlider
                                                        value={value.volume}
                                                        onValueChange={(newValue) => handleSliderChange(control, newValue)}
                                                        min={0}
                                                        max={20}
                                                        step={1}
                                                        label={`Volume: ${value.volume}`}
                                                    />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card>
                            <CardContent className="p-8 text-center">
                                <p className="text-muted-foreground">Selecteer een ruimte om apparaten te bekijken en te
                                    bedienen</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            <Dialog open={isControlCreateOpen} onOpenChange={open => !open && closeControlCreate()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nieuw apparaat toevoegen</DialogTitle>
                    </DialogHeader>
                    <ControlFormDialog
                        initialData={
                            tempCreatePos ? {
                                name: '',
                                type: 'light',
                                upcCode: '',
                                room: tempCreatePos.room,
                                x: tempCreatePos.x,
                                y: tempCreatePos.y,
                                description: '',
                                ...getDefaultValuesForType('light'),
                            } : undefined
                        }
                        onSubmit={handleCreateControl}
                        isLoading={createControl.isPending}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isControlEditOpen} onOpenChange={open => !open && closeControlEdit()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apparaat bewerken</DialogTitle>
                    </DialogHeader>
                    <ControlFormDialog
                        initialData={
                            editingControl ? {
                                name: editingControl.name,
                                type: editingControl.type,
                                upcCode: editingControl.upcCode,
                                room: editingControl.room,
                                x: editingControl.x,
                                y: editingControl.y,
                                description: editingControl.description || '',
                                ...getDefaultValuesForType(editingControl.type),
                                defaultValue: editingControl.defaultValue as any,
                                value: editingControl.value as any,
                            } : undefined
                        }
                        onSubmit={handleUpdateControl}
                        isLoading={updateControl.isPending}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};