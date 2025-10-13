import React, {useCallback, useMemo, useRef, useState} from 'react';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Switch} from '@/components/ui/switch';
import {Slider} from '@/components/ui/slider';
import {Skeleton} from '@/components/ui/skeleton';
import {Dialog, DialogContent, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import type {LucideIcon} from 'lucide-react';
import {Layers, Lightbulb, Lock, Music, Settings, Thermometer} from 'lucide-react';
import {useFloors} from '@/hooks/floors/useFloor.tsx';
import {useRooms} from '@/hooks/rooms/useRoom.tsx';
import {useControls, useCreateControl, useUpdateControl} from '@/hooks/controls/useControls.tsx';
import {useControlFormStore} from '@/hooks/controls/useControlForm.tsx';
import {ControlFormDialog, type ControlFormValues} from '@/components/controls/ControlFormDialog.tsx';
import type {AudioControl, Control, ControlValue, DoorLockControl, LightControl, TemperatureControl} from '@/types';
import {
    isOnWall,
    mapFormValuesToControlValue,
    setAllHeatings,
    toggleAllLightsInRoom
} from '@/hooks/controls/controlsUtils.tsx';
import {toast} from 'sonner';
import {getDefaultValuesForType} from '@/components/controls/controlUtils.tsx';

const clampIntPercent = (n: number) => {
    const v = Math.round(Number(n));
    return Math.max(0, Math.min(100, v));
};

const getDeviceIcon = (type: string): LucideIcon => {
    switch (type) {
        case 'light':
            return Lightbulb;
        case 'heating':
            return Thermometer;
        case 'audio':
            return Music;
        case 'doorlock':
            return Lock;
        default:
            return Settings;
    }
};

const snapDoorToWall = (xPercent: number, yPercent: number) => {
    const leftDist = xPercent;
    const rightDist = 100 - xPercent;
    const topDist = yPercent;
    const bottomDist = 100 - yPercent;

    const min = Math.min(leftDist, rightDist, topDist, bottomDist);
    if (min === leftDist) {
        return {wall: 'left' as const, x: 0, y: clampIntPercent(yPercent), transform: 'translate(-110%, -50%)'};
    } else if (min === rightDist) {
        return {wall: 'right' as const, x: 100, y: clampIntPercent(yPercent), transform: 'translate(10%, -50%)'};
    } else if (min === topDist) {
        return {wall: 'top' as const, x: clampIntPercent(xPercent), y: 0, transform: 'translate(-50%, -110%)'};
    } else {
        return {wall: 'bottom' as const, x: clampIntPercent(xPercent), y: 100, transform: 'translate(-50%, 10%)'};
    }
};

const computeDoorlockOffset = (
    target: Control,
    doorLocks: Control[],
    proximityThreshold = 4
): { x: number; y: number; transform: string } => {
    const base = snapDoorToWall(target.x, target.y);

    const sameWall = doorLocks
        .map(d => ({d, snapped: snapDoorToWall(d.x, d.y)}))
        .filter(item => item.snapped.wall === base.wall);

    const coord = (item: { d: Control; snapped: ReturnType<typeof snapDoorToWall> }) =>
        (base.wall === 'left' || base.wall === 'right') ? item.snapped.y : item.snapped.x;

    sameWall.sort((a, b) => coord(a) - coord(b));

    const baseCoord = (base.wall === 'left' || base.wall === 'right') ? base.y : base.x;

    const nearby = sameWall.filter(item => Math.abs(coord(item) - baseCoord) <= proximityThreshold);

    if (nearby.length <= 1) {
        return {x: base.x, y: base.y, transform: base.transform};
    }

    const index = nearby.findIndex(item => item.d.id === target.id);
    const idx = index >= 0 ? index : nearby.findIndex(item => Math.abs(coord(item) - baseCoord) <= 0.1);
    const spacing = 6;
    const step = Math.ceil((idx + 1) / 2) * spacing;
    const sign = (idx % 2 === 0) ? 1 : -1;

    let newX = base.x;
    let newY = base.y;

    if (base.wall === 'left' || base.wall === 'right') {
        newY = clampIntPercent(base.y + sign * step);
    } else {
        newX = clampIntPercent(base.x + sign * step);
    }

    return {x: newX, y: newY, transform: base.transform};
};

export const FloorPlan: React.FC = () => {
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

    const [selectedFloor, setSelectedFloor] = useState<number>(1);
    const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
    const [isEditingMode, setIsEditingMode] = useState<boolean>(false);

    const [tempCreatePos, setTempCreatePos] = useState<{ x: number; y: number; room: number } | null>(null);

    const currentRooms = useMemo(() => rooms.filter(room => room.floor === selectedFloor), [rooms, selectedFloor]);

    const controlsByRoom = useMemo(() => {
        const grouped: Record<number, Control[]> = {};
        controls.forEach(control => {
            if (!grouped[control.room]) grouped[control.room] = [];
            grouped[control.room].push(control);
        });
        return grouped;
    }, [controls]);


    const getControlStatus = (control: Control): boolean => {
        if (control.type === 'light') return (control.value as LightControl).on_off;
        if (control.type === 'doorlock') return !(control.value as DoorLockControl).locked;
        if (control.type === 'heating') return (control.value as TemperatureControl).temperatuur > 16;
        if (control.type === 'audio') return (control.value as AudioControl).volume > 0;
        return false;
    };

    const handleCreateControl = (data: ControlFormValues) => {
        if (!tempCreatePos && !data.room) {
            toast.error('Geen positie geselecteerd.');
            return;
        }
        const room = data.room ?? tempCreatePos!.room;

        if ((data.type === 'heating' || data.type === 'audio' || data.type === 'doorlock') && controls.some(c => c.room === room && c.type === data.type)) {
            toast.error(
                data.type === 'heating'
                    ? 'Er is al een verwarming in deze kamer.'
                    : data.type === 'audio'
                        ? 'Er is al audio in deze kamer.'
                        : 'Er is al een deurslot in deze kamer.'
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
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const clickX = ((e.clientX - rect.left) / rect.width) * 100;
        const clickY = ((e.clientY - rect.top) / rect.height) * 100;

        if (isEditingMode) {
            setTempCreatePos({x: clampIntPercent(clickX), y: clampIntPercent(clickY), room: room.id});
            openControlCreate();
        } else {
            setSelectedRoom(prev => prev === room.id ? null : room.id);
        }
    };

    const handlePlaceDoor = (e: React.MouseEvent, room: any) => {
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const clickX = ((e.clientX - rect.left) / rect.width) * 100;
        const clickY = ((e.clientY - rect.top) / rect.height) * 100;

        if (!isOnWall(clickX, clickY)) {
            toast.error('Deur moet op een muur geplaatst worden. Klik dicht bij de rand van de kamer.');
            return;
        }

        const existingLock = controls.find(c => c.room === room.id && c.type === 'doorlock');
        if (existingLock) {
            toast.error('Er is al een deurslot in deze kamer.');
            return;
        }

        const snapped = snapDoorToWall(clickX, clickY);
        setTempCreatePos({x: snapped.x, y: snapped.y, room: room.id});
        openControlCreate();
    };

    const sliderTimerRef = useRef<Record<number, number>>({});
    const handleSliderChange = useCallback((control: Control, newValue: number[]) => {
        if (sliderTimerRef.current[control.id]) clearTimeout(sliderTimerRef.current[control.id]);
        sliderTimerRef.current[control.id] = window.setTimeout(() => {
            let updatedValue: ControlValue;
            if (control.type === 'light') {
                const current = control.value as LightControl;
                updatedValue = {...current, brightness: newValue[0]};
            } else if (control.type === 'heating') {
                updatedValue = {temperatuur: newValue[0]};
            } else if (control.type === 'audio') {
                const current = control.value as AudioControl;
                updatedValue = {...current, volume: newValue[0]};
            } else return;

            updateControl.mutate({...control, value: updatedValue});
        }, 300);
    }, [updateControl]);

    if (errorFloor || errorControls) {
        return (
            <div className="p-6 text-center">
                <p className="text-red-600">Er is een fout opgetreden bij het laden.</p>
                <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>Opnieuw
                    proberen</Button>
            </div>
        );
    }

    if (isLoadingFloor || isLoadingControls || isLoadingRooms) {
        return (
            <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
                <Skeleton className="h-8 w-32"/>
                <Skeleton className="h-64 w-full rounded-lg"/>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Floor Plan</h2>
                    <p className="text-muted-foreground">Control your devices on the interactive floor map</p>
                </div>
                <div className="flex items-center gap-2 lg:gap-3">
                    <Layers className="w-4 h-4"/>
                    <Select value={String(selectedFloor)} onValueChange={(v) => setSelectedFloor(Number(v))}>
                        <SelectTrigger className="w-40 lg:w-48">
                            <SelectValue/>
                        </SelectTrigger>
                        <SelectContent>
                            {floors.map(floor => <SelectItem key={floor.id}
                                                             value={String(floor.id)}>{floor.name}</SelectItem>)}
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>{floors.find(f => f.id === selectedFloor)?.name || 'Floor Plan'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div
                                className="relative bg-gray-50 h-64 lg:h-96 rounded-lg border-2 border-dashed border-gray-300">
                                {currentRooms.map(room => {
                                    const roomControls = controlsByRoom[room.id] ?? [];
                                    const doorLocksInRoom = roomControls.filter(c => c.type === 'doorlock');

                                    return (
                                        <div
                                            key={room.id}
                                            className={`absolute border-2 rounded cursor-pointer transition-all overflow-visible ${selectedRoom === room.id ? 'border-blue-500 bg-blue-50' : 'border-gray-400 bg-white hover:bg-gray-100'}`}
                                            style={{
                                                left: `${room.x}%`,
                                                top: `${room.y}%`,
                                                width: `${room.width}%`,
                                                height: `${room.height}%`
                                            }}
                                            onClick={(e) => handleRoomClick(e, room)}
                                            onDoubleClick={(e) => handlePlaceDoor(e, room)}
                                        >
                                            <div className="relative w-full h-full">
                                                <div className="absolute top-1 left-1 z-10 pointer-events-none">
                                                    <p className="text-xs font-medium bg-white/80 px-1 rounded">{room.name}</p>
                                                </div>

                                                <div className="absolute inset-0">
                                                    {roomControls.map(control => {
                                                        const Icon = getDeviceIcon(control.type);
                                                        let renderX: number;
                                                        let renderY: number;
                                                        let transform: string;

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
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    openControlEdit?.(control);
                                                                }}
                                                            >
                                                                {/* visible badge behind icon so it's always readable */}
                                                                <div
                                                                    className="w-6 h-6 flex items-center justify-center rounded-full bg-white/90 shadow-sm">
                                                                    <Icon
                                                                        className={`w-4 h-4 ${getControlStatus(control) ? 'text-green-600' : 'text-gray-700'}`}/>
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

                <div className="space-y-4 lg:space-y-6">
                    {selectedRoom ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{currentRooms.find(r => r.id === selectedRoom)?.name}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex gap-2">
                                        <Button
                                            onClick={() => toggleAllLightsInRoom(controls, selectedRoom, updateControl)}>Alle
                                            lampen aan/uit</Button>
                                        <Button onClick={() => setAllHeatings(controls, 20, updateControl)}>Verwarming
                                            naar 20°C</Button>
                                    </div>

                                    {controlsByRoom[selectedRoom]?.map(control => {
                                        const Icon = getDeviceIcon(control.type);
                                        return (
                                            <div key={control.id} className="p-3 border rounded-lg">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className="w-4 h-4"/>
                                                        <span className="text-sm font-medium">{control.name}</span>
                                                    </div>
                                                    <Switch checked={getControlStatus(control)} onCheckedChange={() => {
                                                        let newValue: ControlValue;
                                                        if (control.type === 'light') {
                                                            const current = control.value as LightControl;
                                                            newValue = {...current, on_off: !current.on_off};
                                                        } else if (control.type === 'doorlock') {
                                                            const current = control.value as DoorLockControl;
                                                            newValue = {locked: !current.locked};
                                                        } else if (control.type === 'heating') {
                                                            const current = control.value as TemperatureControl;
                                                            newValue = {temperatuur: current.temperatuur > 16 ? 16 : 20};
                                                        } else if (control.type === 'audio') {
                                                            const current = control.value as AudioControl;
                                                            newValue = {
                                                                ...current,
                                                                volume: current.volume > 0 ? 0 : 10
                                                            };
                                                        } else return;

                                                        updateControl.mutate({...control, value: newValue});
                                                    }}/>
                                                </div>

                                                {control.type === 'light' && (
                                                    <div className="space-y-2">
                                                        <label
                                                            className="text-xs text-muted-foreground">Brightness: {(control.value as LightControl).brightness}%</label>
                                                        <Slider value={[(control.value as LightControl).brightness]}
                                                                max={100} step={1}
                                                                onValueChange={(val) => handleSliderChange(control, val)}/>
                                                    </div>
                                                )}

                                                {control.type === 'heating' && (
                                                    <div className="space-y-2">
                                                        <label
                                                            className="text-xs text-muted-foreground">Temperature: {(control.value as TemperatureControl).temperatuur}°C</label>
                                                        <Slider
                                                            value={[(control.value as TemperatureControl).temperatuur]}
                                                            min={10} max={30} step={0.5}
                                                            onValueChange={(val) => handleSliderChange(control, val)}/>
                                                    </div>
                                                )}

                                                {control.type === 'audio' && (
                                                    <div className="space-y-2">
                                                        <label
                                                            className="text-xs text-muted-foreground">Volume: {(control.value as AudioControl).volume}</label>
                                                        <Slider value={[(control.value as AudioControl).volume]} min={0}
                                                                max={20} step={1}
                                                                onValueChange={(val) => handleSliderChange(control, val)}/>
                                                    </div>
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
                                <p className="text-muted-foreground">Select a room to view and control devices</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            <Dialog open={isControlCreateOpen} onOpenChange={(v) => !v && closeControlCreate?.()}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Nieuw apparaat toevoegen</DialogTitle></DialogHeader>
                    <ControlFormDialog
                        initialData={
                            tempCreatePos
                                ? {
                                    name: '',
                                    type: 'light',
                                    upcCode: '',
                                    room: tempCreatePos.room,
                                    x: tempCreatePos.x,
                                    y: tempCreatePos.y,
                                    description: '',
                                    ...getDefaultValuesForType('light'),
                                }
                                : undefined
                        }
                        onSubmit={handleCreateControl}
                        isLoading={createControl.isPending}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isControlEditOpen} onOpenChange={(v) => !v && closeControlEdit?.()}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Apparaat bewerken</DialogTitle></DialogHeader>
                    <ControlFormDialog
                        initialData={
                            editingControl
                                ? {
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
                                }
                                : undefined
                        }
                        onSubmit={handleUpdateControl}
                        isLoading={updateControl.isPending}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};
