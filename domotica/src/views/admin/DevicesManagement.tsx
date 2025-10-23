import {useMemo, useState} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Skeleton} from '@/components/ui/skeleton';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {DoorOpen, Lightbulb, Music, Settings, Thermometer, Trash2} from 'lucide-react';
import {useControls, useDeleteControl, useUpdateControl} from '@/hooks/controls/useControls.tsx';
import {useRooms} from '@/hooks/rooms/useRoom.tsx';
import {useControlFormStore} from '@/hooks/controls/useControlForm.tsx';
import {ControlFormDialog, type ControlFormValues} from '@/components/controls/ControlFormDialog.tsx';
import {Dialog, DialogContent, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {confirmDelete} from '@/components/ConfirmDelete';
import type {Control} from '@/types';
import {mapFormValuesToControlValue} from '@/components/controls/controlUtils.tsx';

const deviceConfig = {
    light: {icon: Lightbulb, label: 'Verlichting', color: 'bg-yellow-100 text-yellow-800'},
    heating: {icon: Thermometer, label: 'Temperatuur', color: 'bg-red-100 text-red-800'},
    audio: {icon: Music, label: 'Muziek', color: 'bg-purple-100 text-purple-800'},
    doorlock: {icon: DoorOpen, label: 'Deur', color: 'bg-blue-100 text-blue-800'},
    default: {icon: Settings, label: 'Overig', color: 'bg-gray-100 text-gray-800'}
};

const getControlStatus = (control: Control): boolean => {
    const value = control.value as any;
    switch (control.type) {
        case 'light':
            return value?.on_off ?? false;
        case 'doorlock':
            return !(value?.locked ?? true);
        case 'heating':
            return (value?.temperature ?? 0) > 16;
        case 'audio':
            return (value?.volume ?? 0) > 0;
        default:
            return false;
    }
};

export const DevicesManagement = () => {
    const {data: controls = [], isLoading, error} = useControls();
    const updateControl = useUpdateControl();
    const deleteControl = useDeleteControl();
    const {data: rooms = []} = useRooms();
    const {isEditOpen, editingControl, openEdit, closeEdit} = useControlFormStore();

    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [roomFilter, setRoomFilter] = useState('all');

    const roomMap = useMemo(() =>
            Object.fromEntries(rooms.map(room => [room.id, room.name])),
        [rooms]
    );

    const visibleControls = useMemo(() =>
            controls.filter(control => {
                const matchesType = typeFilter === 'all' || control.type === typeFilter;
                const matchesRoom = roomFilter === 'all' || String(control.room) === roomFilter;
                const matchesSearch = !search || control.name.toLowerCase().includes(search.toLowerCase());
                return matchesType && matchesRoom && matchesSearch;
            }),
        [controls, search, typeFilter, roomFilter]
    );

    const handleUpdate = (data: ControlFormValues) => {
        if (!editingControl) return;

        const {defaultValue, value} = mapFormValuesToControlValue(data);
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
        }, {onSuccess: closeEdit});
    };

    const handleDelete = (id: number) => {
        confirmDelete('Weet u zeker dat u dit apparaat wilt verwijderen?', () =>
            deleteControl.mutate(id)
        );
    };

    if (error) {
        return (
            <div className="p-6 text-center py-12">
                <p className="text-red-600">Er is een fout opgetreden bij het laden van de apparaten.</p>
                <Button className="mt-4" onClick={() => window.location.reload()}>
                    Opnieuw proberen
                </Button>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="mb-6">
                <h2>Apparaten beheren</h2>
                <p className="text-muted-foreground">Beheer van alle domotica apparaten</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Input
                    placeholder="Zoek apparaten..."
                    className="sm:max-w-xs"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="sm:w-48">
                        <SelectValue placeholder="Alle types"/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Alle types</SelectItem>
                        <SelectItem value="light">Verlichting</SelectItem>
                        <SelectItem value="heating">Temperatuur</SelectItem>
                        <SelectItem value="audio">Muziek</SelectItem>
                        <SelectItem value="doorlock">Deur</SelectItem>
                    </SelectContent>
                </Select>
                <Select value={roomFilter} onValueChange={setRoomFilter}>
                    <SelectTrigger className="sm:w-48">
                        <SelectValue placeholder="Alle ruimten"/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Alle ruimten</SelectItem>
                        {rooms.map(room => (
                            <SelectItem key={room.id} value={String(room.id)}>
                                {room.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-5 w-3/4"/>
                                <Skeleton className="h-4 w-1/2"/>
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-20 w-full"/>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleControls.map(control => {
                        const config = deviceConfig[control.type] || deviceConfig.default;
                        const DeviceIcon = config.icon;
                        const isActive = getControlStatus(control);
                        const roomName = roomMap[control.room] || `Ruimte ${control.room}`;

                        return (
                            <Card key={control.id} className={!isActive ? 'opacity-60' : ''}>
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <DeviceIcon className="w-5 h-5"/>
                                            <div>
                                                <CardTitle className="text-base">{control.name}</CardTitle>
                                                <CardDescription>{roomName}</CardDescription>
                                            </div>
                                        </div>
                                        <Badge className={config.color}>
                                            {config.label}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-muted-foreground">Status</span>
                                            <Badge variant={isActive ? 'default' : 'secondary'}>
                                                {isActive ? 'Actief' : 'Inactief'}
                                            </Badge>
                                        </div>
                                        <div className="flex gap-2 pt-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1"
                                                onClick={() => openEdit(control)}
                                            >
                                                <Settings className="w-3 h-3 mr-1"/>
                                                Configureren
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(control.id)}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Trash2 className="w-4 h-4 text-red-600"/>
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {!isLoading && controls.length === 0 && (
                <div className="text-center py-12">
                    <Settings className="w-12 h-12 mx-auto text-muted-foreground mb-4"/>
                    <h3>Geen apparaten gevonden</h3>
                </div>
            )}

            <Dialog open={isEditOpen} onOpenChange={open => !open && closeEdit()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apparaat bewerken</DialogTitle>
                    </DialogHeader>
                    <ControlFormDialog
                        initialData={editingControl ? {
                            name: editingControl.name,
                            type: editingControl.type,
                            upcCode: editingControl.upcCode,
                            room: editingControl.room,
                            x: editingControl.x,
                            y: editingControl.y,
                            description: editingControl.description || '',
                            defaultValue: (editingControl.defaultValue as any)?.brightness
                                ?? (editingControl.defaultValue as any)?.temperature
                                ?? (editingControl.defaultValue as any)?.volume
                                ?? (editingControl.defaultValue as any)?.locked,
                            value: (editingControl.value as any)?.brightness
                                ?? (editingControl.value as any)?.temperature
                                ?? (editingControl.value as any)?.volume
                                ?? (editingControl.value as any)?.locked,
                        } : undefined}
                        onSubmit={handleUpdate}
                        isLoading={updateControl.isPending}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};