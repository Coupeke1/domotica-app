import React, {useState, useMemo, useRef, useCallback} from 'react';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Switch} from '@/components/ui/switch';
import {Slider} from '@/components/ui/slider';
import {Skeleton} from '@/components/ui/skeleton';
import {Dialog, DialogContent, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Layers, Lightbulb, Lock, Music, Plus, Settings, Thermometer} from 'lucide-react';
import {useAuth} from '@/contexts/AuthContext';
import {useFloors} from "@/hooks/floors/useFloor.tsx";
import {useRooms} from "@/hooks/rooms/useRoom.tsx";
import {confirmDelete} from "@/components/ConfirmDelete.tsx";
import {useControls, useCreateControl, useDeleteControl, useUpdateControl} from "@/hooks/controls/useControls.tsx";
import {useControlFormStore} from "@/hooks/controls/useControlForm.tsx";
import {ControlFormDialog, type ControlFormValues} from "@/components/controls/ControlFormDialog.tsx";
import type {Control, ControlValue, LightControl, TemperatureControl, AudioControl, DoorLockControl} from "@/types";


const getDeviceIcon = (type: string) => {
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

export const FloorPlan: React.FC = () => {
    const {user} = useAuth();
    const isAdmin = user?.role === 'admin';

    const { data: floors = [], isLoading: isLoadingFloor, error: errorFloor } = useFloors();
    const { data: rooms = [], isLoading: isLoadingRooms } = useRooms();
    const {data: controls = [], isLoading: isLoadingControls, error: errorControls} = useControls();
    const createControl = useCreateControl();
    const updateControl = useUpdateControl();
    const deleteControl = useDeleteControl();

    const isLoading = isLoadingFloor || isLoadingControls || isLoadingRooms;


    const {
        isCreateOpen: isControlCreateOpen,
        isEditOpen: isControlEditOpen,
        editingControl,
        openCreate: openControlCreate,
        closeCreate: closeControlCreate,
        openEdit: openControlEdit,
        closeEdit: closeControlEdit,
    } = useControlFormStore();

    function mapFormValuesToControlValue(data: ControlFormValues) {
        let defaultValue: ControlValue;
        let value: ControlValue;

        switch (data.type) {
            case "light":
                defaultValue = {
                    on_off: typeof data.defaultValue === "boolean" ? data.defaultValue : data.defaultValue > 0,
                    brightness: typeof data.defaultValue === "number" ? data.defaultValue : 0,
                };
                value = {
                    on_off: typeof data.value === "boolean" ? data.value : data.value > 0,
                    brightness: typeof data.value === "number" ? data.value : 0,
                };
                break;
            case "heating":
                defaultValue = { temperatuur: data.defaultValue as number };
                value = { temperatuur: data.value as number };
                break;
            case "audio":
                defaultValue = { volume: data.defaultValue as number, playlist: "" };
                value = { volume: data.value as number, playlist: "" };
                break;
            case "doorlock":
                defaultValue = { locked: data.defaultValue as boolean };
                value = { locked: data.value as boolean };
                break;
        }

        return { defaultValue, value };
    }

    const handleCreateControl = (data: ControlFormValues) => {
        const { defaultValue, value } = mapFormValuesToControlValue(data);

        createControl.mutate(
            {
                name: data.name,
                type: data.type,
                upcCode: data.upcCode,
                defaultValue,
                value,
                room: data.room,
                x: data.x,
                y: data.y,
                description: data.description,
            },
            { onSuccess: closeControlCreate }
        );
    };

    const handleUpdateControl = (data: ControlFormValues) => {
        if (!editingControl) return;
        const { defaultValue, value } = mapFormValuesToControlValue(data);

        updateControl.mutate(
            {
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
            },
            { onSuccess: closeControlEdit }
        );
    };

    const [selectedFloor, setSelectedFloor] = useState<number>(1);
    const [selectedRoom, setSelectedRoom] = useState<number | null>(null);

    const currentRooms = useMemo(() => {
        return rooms.filter(room => room.floor === selectedFloor);
    }, [rooms, selectedFloor]);

    const controlsByRoom = useMemo(() => {
        const grouped: Record<number, Control[]> = {};
        controls.forEach(control => {
            if (!grouped[control.room]) {
                grouped[control.room] = [];
            }
            grouped[control.room].push(control);
        });
        return grouped;
    }, [controls]);

    const getControlStatus = (control: Control): boolean => {
        if (control.type === 'light') {
            return (control.value as LightControl).on_off;
        } else if (control.type === 'doorlock') {
            return !(control.value as DoorLockControl).locked;
        } else if (control.type === 'heating') {
            return (control.value as TemperatureControl).temperatuur > 16;
        } else if (control.type === 'audio') {
            return (control.value as AudioControl).volume > 0;
        }
        return false;
    };


    const handleControlToggle = (control: Control) => {
        let newValue: ControlValue;
        
        if (control.type === 'light') {
            const current = control.value as LightControl;
            newValue = { ...current, on_off: !current.on_off };
        } else if (control.type === 'doorlock') {
            const current = control.value as DoorLockControl;
            newValue = { locked: !current.locked };
        } else if (control.type === 'heating') {
            const current = control.value as TemperatureControl;
            newValue = { temperatuur: current.temperatuur > 16 ? 16 : 20 };
        } else if (control.type === 'audio') {
            const current = control.value as AudioControl;
            newValue = { ...current, volume: current.volume > 0 ? 0 : 50 };
        } else {
            return;
        }

        updateControl.mutate({
            id: control.id,
            name: control.name,
            type: control.type,
            upcCode: control.upcCode,
            defaultValue: control.defaultValue,
            value: newValue,
            room: control.room,
            x: control.x,
            y: control.y,
            description: control.description,
        });
    };


    const sliderTimerRef = useRef<Record<number, number>>({});

    const handleSliderChange = useCallback((control: Control, newValue: number[]) => {
        if (sliderTimerRef.current[control.id]) {
            clearTimeout(sliderTimerRef.current[control.id]);
        }

        sliderTimerRef.current[control.id] = setTimeout(() => {
            let updatedValue: ControlValue;
            
            if (control.type === 'light') {
                const current = control.value as LightControl;
                updatedValue = { ...current, brightness: newValue[0] };
            } else if (control.type === 'heating') {
                updatedValue = { temperatuur: newValue[0] };
            } else if (control.type === 'audio') {
                const current = control.value as AudioControl;
                updatedValue = { ...current, volume: newValue[0] };
            } else {
                return;
            }

            updateControl.mutate({
                id: control.id,
                name: control.name,
                type: control.type,
                upcCode: control.upcCode,
                defaultValue: control.defaultValue,
                value: updatedValue,
                room: control.room,
                x: control.x,
                y: control.y,
                description: control.description,
            });
        }, 300);
    }, [updateControl]);

    if (errorFloor || errorControls) {
        return (
            <div className="p-6">
                <div className="text-center py-12">
                    <p className="text-red-600">Er is een fout opgetreden bij het laden.</p>
                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={() => window.location.reload()}
                    >
                        Opnieuw proberen
                    </Button>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">

                <div className="flex items-center justify-between">
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-32" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-4 w-4" />
                        <Skeleton className="h-10 w-48" />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">

                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <Skeleton className="h-6 w-24" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-64 lg:h-96 w-full rounded-lg" />
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-4">
                        <Card>
                            <CardContent className="p-8 space-y-4">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }


    const handleAddDevice = () => {
        openControlCreate();
    };
    
    const handleEditDevice = (control: Control) => {
        openControlEdit(control);
    };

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
                            {floors.map((floor) => (
                                <SelectItem key={floor.id} value={String(floor.id)}>
                                    {floor.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>


            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                {/* Floor Map */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>{floors.find((f) => f.id === selectedFloor)?.name || 'Floor Plan'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div
                                className="relative bg-gray-50 h-64 lg:h-96 rounded-lg border-2 border-dashed border-gray-300">
                                {currentRooms.map((room) => (
                                    <div
                                        key={room.id}
                                        className={`absolute border-2 rounded cursor-pointer transition-all ${
                                            selectedRoom === room.id
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-gray-400 bg-white hover:bg-gray-100'
                                        }`}
                                        style={{
                                            left: `${room.x}%`,
                                            top: `${room.y}%`,
                                            width: `${room.width}%`,
                                            height: `${room.height}%`,
                                        }}
                                        onClick={() => setSelectedRoom(selectedRoom === room.id ? null : room.id)}
                                    >
                                        <div className="p-2 h-full flex items-center justify-center text-center">
                                            <div>
                                                <p className="text-sm font-medium">{room.name}</p>
                                                {controlsByRoom[room.id] && (
                                                    <div className="flex justify-center gap-1 mt-1">
                                                        {controlsByRoom[room.id].map((control) => {
                                                            const Icon = getDeviceIcon(control.type);
                                                            return (
                                                                <Icon
                                                                    key={control.id}
                                                                    className={`w-3 h-3 ${getControlStatus(control) ? 'text-green-600' : 'text-gray-400'}`}
                                                                />
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Room Controls */}
                <div className="space-y-4 lg:space-y-6">
                    {selectedRoom ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>{currentRooms.find((r) => r.id === selectedRoom)?.name}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {controlsByRoom[selectedRoom]?.map((control) => {
                                        const Icon = getDeviceIcon(control.type);
                                        return (
                                            <div key={control.id} className="p-3 border rounded-lg">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className="w-4 h-4"/>
                                                        <span className="text-sm font-medium">{control.name}</span>
                                                    </div>

                                                    <Switch 
                                                        checked={getControlStatus(control)}
                                                        onCheckedChange={() => handleControlToggle(control)}
                                                    />
                                                </div>

                                                {control.type === 'light' && (
                                                    <div className="space-y-2">
                                                        <label className="text-xs text-muted-foreground">
                                                            Brightness: {(control.value as LightControl).brightness}%
                                                        </label>
                                                        <Slider 
                                                            value={[(control.value as LightControl).brightness]} 
                                                            max={100} 
                                                            step={1}
                                                            onValueChange={(val) => handleSliderChange(control, val)}
                                                        />
                                                    </div>
                                                )}

                                                {control.type === 'heating' && (
                                                    <div className="space-y-2">
                                                        <label className="text-xs text-muted-foreground">
                                                            Temperature: {(control.value as TemperatureControl).temperatuur}°C
                                                        </label>
                                                        <Slider 
                                                            value={[(control.value as TemperatureControl).temperatuur]} 
                                                            min={15} 
                                                            max={30} 
                                                            step={0.5}
                                                            onValueChange={(val) => handleSliderChange(control, val)}
                                                        />
                                                    </div>
                                                )}

                                                {control.type === 'audio' && (
                                                    <div className="space-y-2">
                                                        <label className="text-xs text-muted-foreground">
                                                            Volume: {(control.value as AudioControl).volume}%
                                                        </label>
                                                        <Slider 
                                                            value={[(control.value as AudioControl).volume]} 
                                                            min={0} 
                                                            max={100} 
                                                            step={1}
                                                            onValueChange={(val) => handleSliderChange(control, val)}
                                                        />
                                                    </div>
                                                )}

                                                {/* Only admins can edit devices */}
                                                {isAdmin && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleEditDevice(control)}
                                                        className="mt-2 w-full"
                                                    >
                                                        <Settings className="w-3 h-3 mr-1"/>
                                                        Edit Device
                                                    </Button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Only admins can add devices */}
                                {isAdmin && (
                                    <Button variant="outline" className="mt-4 w-full" onClick={handleAddDevice}>
                                        <Plus className="w-4 h-4 mr-2"/>
                                        Add Device
                                    </Button>
                                )}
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

            {/* Create Control Dialog */}
            <Dialog open={isControlCreateOpen} onOpenChange={(v) => v || closeControlCreate()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nieuw apparaat toevoegen</DialogTitle>
                    </DialogHeader>
                    <ControlFormDialog 
                        onSubmit={handleCreateControl} 
                        isLoading={createControl.isPending}
                    />
                </DialogContent>
            </Dialog>

            {/* Edit Control Dialog */}
            <Dialog open={isControlEditOpen} onOpenChange={(v) => v || closeControlEdit()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apparaat bewerken</DialogTitle>
                    </DialogHeader>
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
                                    defaultValue: editingControl.type === 'light'
                                        ? (editingControl.defaultValue as LightControl).brightness
                                        : editingControl.type === 'heating'
                                        ? (editingControl.defaultValue as TemperatureControl).temperatuur
                                        : editingControl.type === 'audio'
                                        ? (editingControl.defaultValue as AudioControl).volume
                                        : (editingControl.defaultValue as DoorLockControl).locked,
                                    value: editingControl.type === 'light'
                                        ? (editingControl.value as LightControl).brightness
                                        : editingControl.type === 'heating'
                                        ? (editingControl.value as TemperatureControl).temperatuur
                                        : editingControl.type === 'audio'
                                        ? (editingControl.value as AudioControl).volume
                                        : (editingControl.value as DoorLockControl).locked,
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
