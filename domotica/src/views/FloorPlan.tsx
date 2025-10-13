import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Layers, Lightbulb, Lock, Music, Settings, Thermometer } from 'lucide-react';
import { useFloors } from '@/hooks/floors/useFloor.tsx';
import { useRooms } from '@/hooks/rooms/useRoom.tsx';
import { useControls, useCreateControl, useUpdateControl } from '@/hooks/controls/useControls.tsx';
import { useControlFormStore } from '@/hooks/controls/useControlForm.tsx';
import { ControlFormDialog, type ControlFormValues } from '@/components/controls/ControlFormDialog.tsx';
import type { AudioControl, Control, ControlValue, DoorLockControl, LightControl, TemperatureControl } from '@/types';
import { isOnWall, mapFormValuesToControlValue, setAllHeatings, toggleAllLightsInRoom } from '@/hooks/controls/controllsUtils.tsx';
import { toast } from 'sonner';
import { getDefaultValuesForType } from "@/components/controls/controlUtils.tsx";

const getDeviceIcon = (type: string) => {
    switch (type) {
        case 'light': return Lightbulb;
        case 'heating': return Thermometer;
        case 'audio': return Music;
        case 'doorlock': return Lock;
        default: return Settings;
    }
};

export const FloorPlan: React.FC = () => {
    const { data: floors = [], isLoading: isLoadingFloor, error: errorFloor } = useFloors();
    const { data: rooms = [], isLoading: isLoadingRooms } = useRooms();
    const { data: controls = [], isLoading: isLoadingControls, error: errorControls } = useControls();
    const createControl = useCreateControl();
    const updateControl = useUpdateControl();

    const {
        isCreateOpen: isControlCreateOpen,
        isEditOpen: isControlEditOpen,
        editingControl,
        closeCreate: closeControlCreate,
        closeEdit: closeControlEdit,
        openCreate: openControlCreate,
        openEdit: openControlEdit,
    } = useControlFormStore();

    const [selectedFloor, setSelectedFloor] = useState<number>(1);
    const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
    const [tempCreatePos, setTempCreatePos] = useState<{ x: number; y: number; room: number } | null>(null);

    const currentRooms = useMemo(() => rooms.filter(r => r.floor === selectedFloor), [rooms, selectedFloor]);

    const controlsByRoom = useMemo(() => {
        const grouped: Record<number, Control[]> = {};
        controls.forEach(c => {
            if (!grouped[c.room]) grouped[c.room] = [];
            grouped[c.room].push(c);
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
        if ((data.type === 'heating' || data.type === 'audio') && controls.some(c => c.room === room && c.type === data.type)) {
            toast.error(data.type === 'heating' ? 'Er is al een verwarming in deze kamer.' : 'Er is al audio in deze kamer.');
            return;
        }

        const { defaultValue, value } = mapFormValuesToControlValue(data);
        createControl.mutate({
            name: data.name,
            type: data.type,
            upcCode: data.upcCode,
            defaultValue,
            value,
            room,
            x: data.x ?? tempCreatePos?.x ?? 50,
            y: data.y ?? tempCreatePos?.y ?? 50,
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
        const { defaultValue, value } = mapFormValuesToControlValue(data);
        updateControl.mutate({
            id: editingControl.id,
            name: data.name,
            type: data.type,
            upcCode: data.upcCode,
            defaultValue,
            value,
            room: data.room,
            x: data.x,
            y: data.y,
            description: data.description,
        }, { onSuccess: closeControlEdit });
    };

    const handleRoomClick = (e: React.MouseEvent, room: any) => {
        setSelectedRoom(prev => (prev === room.id ? null : room.id));
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const relX = Math.round(((e.clientX - rect.left) / rect.width) * 100);
        const relY = Math.round(((e.clientY - rect.top) / rect.height) * 100);
        setTempCreatePos({ x: relX, y: relY, room: room.id });
        openControlCreate();
    };

    const handlePlaceDoor = (e: React.MouseEvent, room: any) => {
        const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const relX = ((e.clientX - rect.left) / rect.width) * 100;
        const relY = ((e.clientY - rect.top) / rect.height) * 100;

        if (!isOnWall(relX, relY)) {
            toast.error('Deur moet op een muur geplaatst worden. Klik dicht bij de rand van de kamer.');
            return;
        }
        setTempCreatePos({ x: Number(relX.toFixed(2)), y: Number(relY.toFixed(2)), room: room.id });
        openControlCreate();
    };

    const sliderTimerRef = useRef<Record<number, number>>({});

    const handleSliderChange = useCallback((control: Control, newValue: number[]) => {
        if (sliderTimerRef.current[control.id]) clearTimeout(sliderTimerRef.current[control.id]);
        sliderTimerRef.current[control.id] = window.setTimeout(() => {
            let updatedValue: ControlValue;
            if (control.type === 'light') {
                updatedValue = { ...(control.value as LightControl), brightness: newValue[0] };
            } else if (control.type === 'heating') {
                updatedValue = { temperatuur: newValue[0] };
            } else if (control.type === 'audio') {
                updatedValue = { ...(control.value as AudioControl), volume: newValue[0] };
            } else return;

            updateControl.mutate({ ...control, value: updatedValue });
        }, 300);
    }, [updateControl]);

    const handleIconClick = (e: React.MouseEvent, control: Control) => {
        e.stopPropagation();
        openControlEdit(control);
    };

    if (errorFloor || errorControls) {
        return (
            <div className="p-6 text-center">
                <p className="text-red-600">Er is een fout opgetreden bij het laden.</p>
                <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>Opnieuw proberen</Button>
            </div>
        );
    }

    if (isLoadingFloor || isLoadingRooms || isLoadingControls) {
        return (
            <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
                <Skeleton className="h-64 w-full rounded-lg" />
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between">
                <h2>Floor Plan</h2>
                <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4"/>
                    <Select value={String(selectedFloor)} onValueChange={v => setSelectedFloor(Number(v))}>
                        <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {floors.map(f => <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader><CardTitle>{floors.find(f => f.id === selectedFloor)?.name || 'Floor Plan'}</CardTitle></CardHeader>
                        <CardContent>
                            <div className="relative bg-gray-50 h-64 lg:h-96 rounded-lg border-2 border-dashed border-gray-300">
                                {currentRooms.map(room => (
                                    <div
                                        key={room.id}
                                        className={`absolute border-2 rounded cursor-pointer transition-all ${selectedRoom === room.id ? 'border-blue-500 bg-blue-50' : 'border-gray-400 bg-white hover:bg-gray-100'}`}
                                        style={{ left: `${room.x}%`, top: `${room.y}%`, width: `${room.width}%`, height: `${room.height}%` }}
                                        onClick={e => handleRoomClick(e, room)}
                                        onDoubleClick={e => handlePlaceDoor(e, room)}
                                    >
                                        <div className="p-2 h-full flex flex-col items-center justify-center text-center">
                                            <p className="text-sm font-medium">{room.name}</p>
                                            {controlsByRoom[room.id]?.map(control => {
                                                const Icon = getDeviceIcon(control.type);
                                                return (
                                                    <div
                                                        key={control.id}
                                                        onClick={e => handleIconClick(e, control)}
                                                        className="absolute"
                                                        style={{ left: `${control.x}%`, top: `${control.y}%`, transform: 'translate(-50%, -50%)' }}
                                                    >
                                                        <Icon className={`w-4 h-4 ${getControlStatus(control) ? 'text-green-600' : 'text-gray-400'}`} />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-4 lg:space-y-6">
                    {selectedRoom ? (
                        <Card>
                            <CardHeader><CardTitle>{currentRooms.find(r => r.id === selectedRoom)?.name}</CardTitle></CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex gap-2">
                                        <Button onClick={() => toggleAllLightsInRoom(controls, selectedRoom, updateControl)}>Alle lampen aan/uit</Button>
                                        <Button onClick={() => setAllHeatings(controls, 20, updateControl)}>Verwarming naar 20°C</Button>
                                    </div>

                                    {controlsByRoom[selectedRoom]?.map(control => {
                                        const Icon = getDeviceIcon(control.type);
                                        return (
                                            <div key={control.id} className="p-3 border rounded-lg">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-2"><Icon className="w-4 h-4"/>{control.name}</div>
                                                    <Switch checked={getControlStatus(control)} onCheckedChange={() => handleSliderChange(control, [(control.type === 'light' ? (control.value as LightControl).on_off ? 0 : 100 : control.type === 'heating' ? 20 : control.type === 'audio' ? 10 : 0)])} />
                                                </div>
                                                {(control.type === 'light' || control.type === 'heating' || control.type === 'audio') && (
                                                    <Slider value={[(control.type === 'light' ? (control.value as LightControl).brightness : control.type === 'heating' ? (control.value as TemperatureControl).temperatuur : (control.value as AudioControl).volume)]} min={0} max={control.type === 'heating' ? 30 : 100} step={control.type === 'heating' ? 0.5 : 1} onValueChange={(val) => handleSliderChange(control, val)} />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card><CardContent className="p-8 text-center"><p className="text-muted-foreground">Select a room to view and control devices</p></CardContent></Card>
                    )}
                </div>
            </div>

            <Dialog open={isControlCreateOpen} onOpenChange={v => !v && closeControlCreate?.()}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Nieuw apparaat toevoegen</DialogTitle></DialogHeader>
                    <ControlFormDialog
                        initialData={tempCreatePos ? { name: '', type: 'light', upcCode: '', room: tempCreatePos.room, x: tempCreatePos.x, y: tempCreatePos.y, description: '', ...getDefaultValuesForType('light') } : undefined}
                        onSubmit={handleCreateControl}
                        isLoading={createControl.isPending}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isControlEditOpen} onOpenChange={v => !v && closeControlEdit?.()}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Apparaat bewerken</DialogTitle></DialogHeader>
                    <ControlFormDialog
                        initialData={editingControl ? { ...editingControl, ...getDefaultValuesForType(editingControl.type) } : undefined}
                        onSubmit={handleUpdateControl}
                        isLoading={updateControl.isPending}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};
