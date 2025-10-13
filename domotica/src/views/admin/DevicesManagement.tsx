import React from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Skeleton} from '@/components/ui/skeleton';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from '@/components/ui/select';
import {DoorOpen, Lightbulb, Music, Plus, Settings, Thermometer, Trash2, Wifi, WifiOff,} from 'lucide-react';
import {useControls, useCreateControl, useDeleteControl, useUpdateControl,} from '@/hooks/controls/useControls.tsx';
import {useRooms} from '@/hooks/rooms/useRoom.tsx';
import {useControlFormStore} from '@/hooks/controls/useControlForm.tsx';
import {ControlFormDialog, type ControlFormValues} from '@/components/controls/ControlFormDialog.tsx';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from '@/components/ui/dialog';
import {confirmDelete} from '@/components/ConfirmDelete';
import type {AudioControl, Control, ControlValue, DoorLockControl, LightControl, TemperatureControl,} from '@/types';

const getDeviceIcon = (type: Control['type']) => {
    switch (type) {
        case 'light':
            return Lightbulb;
        case 'heating':
            return Thermometer;
        case 'audio':
            return Music;
        case 'doorlock':
            return DoorOpen;
        default:
            return Settings;
    }
};

const getDeviceTypeLabel = (type: Control['type']): string => {
    switch (type) {
        case 'light':
            return 'Verlichting';
        case 'heating':
            return 'Temperatuur';
        case 'audio':
            return 'Muziek';
        case 'doorlock':
            return 'Deur';
        default:
            return 'Overig';
    }
};

const getDeviceTypeColor = (type: Control['type']): string => {
    switch (type) {
        case 'light':
            return 'bg-yellow-100 text-yellow-800';
        case 'heating':
            return 'bg-red-100 text-red-800';
        case 'audio':
            return 'bg-purple-100 text-purple-800';
        case 'doorlock':
            return 'bg-blue-100 text-blue-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const getControlStatus = (control: Control): boolean => {
    if (control.type === 'light') return ((control.value as LightControl).on_off ?? false);
    if (control.type === 'doorlock') return !((control.value as DoorLockControl).locked ?? true);
    if (control.type === 'heating') return ((control.value as TemperatureControl).temperatuur ?? 0) > 16;
    if (control.type === 'audio') return ((control.value as AudioControl).volume ?? 0) > 0;
    return false;
};

export const DevicesManagement: React.FC = () => {
    const {data: controls = [], isLoading, error} = useControls();
    const createControl = useCreateControl();
    const updateControl = useUpdateControl();
    const deleteControl = useDeleteControl();
    const {data: rooms = []} = useRooms();

    const {
        isCreateOpen: isControlCreateOpen,
        isEditOpen: isControlEditOpen,
        editingControl,
        openCreate: openControlCreate,
        openEdit: openControlEdit,
        closeCreate: closeControlCreate,
        closeEdit: closeControlEdit,
    } = useControlFormStore();

    const [search, setSearch] = React.useState('');
    const [typeFilter, setTypeFilter] = React.useState<string>('all');
    const [roomFilter, setRoomFilter] = React.useState<string>('all');

    const roomMap = React.useMemo(() => {
        const m: Record<number, string> = {};
        rooms.forEach((r) => (m[r.id] = r.name));
        return m;
    }, [rooms]);

    const visibleControls = React.useMemo(() => {
        return controls.filter((c) => {
            if (typeFilter !== 'all' && c.type !== typeFilter) return false;
            if (roomFilter !== 'all' && String(c.room) !== roomFilter) return false;
            if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        });
    }, [controls, search, typeFilter, roomFilter]);

    function mapFormValuesToControlValue(data: ControlFormValues) {
        let defaultValue: ControlValue;
        let value: ControlValue;

        switch (data.type) {
            case 'light':
                defaultValue = {
                    on_off: typeof data.defaultValue === 'boolean' ? data.defaultValue : (data.defaultValue as number) > 0,
                    brightness: typeof data.defaultValue === 'number' ? data.defaultValue : 0,
                };
                value = {
                    on_off: typeof data.value === 'boolean' ? data.value : (data.value as number) > 0,
                    brightness: typeof data.value === 'number' ? data.value : 0,
                };
                break;
            case 'heating':
                defaultValue = {temperatuur: data.defaultValue as number};
                value = {temperatuur: data.value as number};
                break;
            case 'audio':
                defaultValue = {volume: data.defaultValue as number, playlist: ''};
                value = {volume: data.value as number, playlist: ''};
                break;
            case 'doorlock':
                defaultValue = {locked: data.defaultValue as boolean};
                value = {locked: data.value as boolean};
                break;
            default:
                defaultValue = {} as ControlValue;
                value = {} as ControlValue;
        }

        return {defaultValue, value};
    }

    const handleCreateControl = (data: ControlFormValues) => {
        const {defaultValue, value} = mapFormValuesToControlValue(data);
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
            {onSuccess: () => closeControlCreate?.()}
        );
    };

    const handleUpdateControl = (data: ControlFormValues) => {
        if (!editingControl) return;
        const {defaultValue, value} = mapFormValuesToControlValue(data);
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
            {onSuccess: () => closeControlEdit?.()}
        );
    };

    const handleDelete = (id: number) => {
        confirmDelete('Weet u zeker dat u dit apparaat wilt verwijderen?', () => deleteControl.mutate(id));
    };

    if (error) {
        return (
            <div className="p-6">
                <div className="text-center py-12">
                    <p className="text-red-600">Er is een fout opgetreden bij het laden van de apparaten.</p>
                    <Button className="mt-4" onClick={() => window.location.reload()}>
                        Opnieuw proberen
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2>Apparaten beheren</h2>
                    <p className="text-muted-foreground">Beheer van alle domotica apparaten</p>
                </div>

                <Dialog open={isControlCreateOpen}
                        onOpenChange={(v) => (v ? openControlCreate() : closeControlCreate())}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2"/>
                            Nieuw apparaat
                        </Button>
                    </DialogTrigger>
                </Dialog>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Input placeholder="Zoek apparaten..." className="sm:max-w-xs" value={search}
                       onChange={(e) => setSearch(e.target.value)}/>

                <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v)}>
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

                <Select value={roomFilter} onValueChange={(v) => setRoomFilter(v)}>
                    <SelectTrigger className="sm:w-48">
                        <SelectValue placeholder="Alle ruimten"/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Alle ruimten</SelectItem>
                        {rooms.map((r) => (
                            <SelectItem key={r.id} value={String(r.id)}>
                                {r.name}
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
                    {visibleControls.map((control) => {
                        const DeviceIcon = getDeviceIcon(control.type);
                        const isActive = getControlStatus(control);
                        const isOnline = Boolean(control.upcCode && control.upcCode.length > 0);
                        const roomName = roomMap[control.room] ?? `Ruimte ${control.room}`;

                        return (
                            <Card key={control.id}
                                  className={`transition-all hover:shadow-md ${!isActive ? 'opacity-60' : ''}`}>
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <DeviceIcon className="w-5 h-5"/>
                                            <div>
                                                <CardTitle className="text-base">{control.name}</CardTitle>
                                                <CardDescription>{roomName}</CardDescription>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-1">
                                            <Badge
                                                className={getDeviceTypeColor(control.type)}>{getDeviceTypeLabel(control.type)}</Badge>
                                            {isOnline ? <Wifi className="w-4 h-4 text-green-600"/> :
                                                <WifiOff className="w-4 h-4 text-red-600"/>}
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-muted-foreground">Status</span>
                                            <div className="flex items-center gap-2">
                                                <Badge
                                                    variant={isOnline ? 'default' : 'destructive'}>{isOnline ? 'Online' : 'Offline'}</Badge>
                                                <Badge
                                                    variant={isActive ? 'default' : 'secondary'}>{isActive ? 'Actief' : 'Inactief'}</Badge>
                                            </div>
                                        </div>

                                        <div className="flex gap-2 pt-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="flex-1"
                                                onClick={() => {
                                                    openControlEdit(control);
                                                }}
                                            >
                                                <Settings className="w-3 h-3 mr-1"/>
                                                Configureren
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDelete(control.id)}
                                                className="h-8 w-8 p-0 flex items-center justify-center"
                                                aria-label="Verwijderen"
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

            {controls && controls.length === 0 && (
                <div className="text-center py-12">
                    <Settings className="w-12 h-12 mx-auto text-muted-foreground mb-4"/>
                    <h3>Geen apparaten gevonden</h3>
                    <p className="text-muted-foreground mb-4">Voeg uw eerste apparaat toe om te beginnen.</p>
                    <Button onClick={() => openControlCreate()}>
                        <Plus className="w-4 h-4 mr-2"/>
                        Eerste apparaat toevoegen
                    </Button>
                </div>
            )}

            <Dialog open={Boolean(isControlCreateOpen)} onOpenChange={(v) => !v && closeControlCreate?.()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nieuw apparaat toevoegen</DialogTitle>
                    </DialogHeader>
                    <ControlFormDialog onSubmit={handleCreateControl} isLoading={createControl.isPending}/>
                </DialogContent>
            </Dialog>

            <Dialog open={Boolean(isControlEditOpen)} onOpenChange={(v) => !v && closeControlEdit?.()}>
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
                                    defaultValue:
                                        editingControl.type === 'light'
                                            ? (editingControl.defaultValue as LightControl).brightness
                                            : editingControl.type === 'heating'
                                                ? (editingControl.defaultValue as TemperatureControl).temperatuur
                                                : editingControl.type === 'audio'
                                                    ? (editingControl.defaultValue as AudioControl).volume
                                                    : (editingControl.defaultValue as DoorLockControl).locked,
                                    value:
                                        editingControl.type === 'light'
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
