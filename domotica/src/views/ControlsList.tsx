import React, {useCallback, useMemo, useRef, useState} from 'react';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Switch} from '@/components/ui/switch';
import {Slider} from '@/components/ui/slider';
import {Input} from '@/components/ui/input';
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from '@/components/ui/collapsible';

import {getDeviceIcon as getBaseIcon} from "@/components/controls/controlUtils.tsx";
import {ChevronDown, ChevronRight, Home, Search, Volume2} from 'lucide-react';

import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {useFloors} from '@/hooks/floors/useFloor.tsx';
import {useRooms} from '@/hooks/rooms/useRoom.tsx';
import {useControls, useUpdateControl} from '@/hooks/controls/useControls.tsx';
import type {AudioControl, Control, ControlValue, DoorLockControl, LightControl, TemperatureControl} from '@/types';

type UIDevice = {
    id: string;
    type: 'light' | 'temperature' | 'music' | 'lock' | string;
    name: string;
    status: boolean;
    brightness?: number;
    value?: number;
    volume?: number;
    location?: string;
    rawControl?: Control;
};

export const ControlsList: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedRooms, setExpandedRooms] = useState<string[]>(['living', 'kitchen']);
    const [typeFilter, setTypeFilter] = useState<'all' | 'light' | 'heating' | 'audio' | 'doorlock'>('all');

    const {data: floors = []} = useFloors();
    const {data: rooms = []} = useRooms();
    const {data: controls = [], isLoading: isLoadingControls} = useControls();
    const updateControl = useUpdateControl();

    const sliderTimerRef = useRef<Record<string, number>>({});

    const toggleRoom = (roomId: string) => {
        setExpandedRooms(prev =>
            prev.includes(roomId)
                ? prev.filter(id => id !== roomId)
                : [...prev, roomId]
        );
    };

    const getDeviceIcon = (type: string) => {
        const normalizedType = type === 'temperature' ? 'heating'
            : type === 'music' ? 'audio'
                : type === 'lock' ? 'doorlock'
                    : type;
        return getBaseIcon(normalizedType);
    };

    const getStatusColor = (typ: string, status: boolean) => {
        if (!status) return 'text-gray-400 dark:text-gray-500';
        switch (typ) {
            case 'light':
                return 'text-yellow-500';
            case 'temperature':
                return 'text-blue-500';
            case 'music':
                return 'text-green-500';
            case 'lock':
                return status ? 'text-red-500' : 'text-green-500';
            default:
                return 'text-gray-500';
        }
    };

    const isLight = (control: Control): control is Control & { value: LightControl } => control.type === 'light';
    const isAudio = (control: Control): control is Control & { value: AudioControl } => control.type === 'audio';
    const isHeating = (control: Control): control is Control & {
        value: TemperatureControl
    } => control.type === 'heating';
    const isDoorLock = (control: Control): control is Control & {
        value: DoorLockControl
    } => control.type === 'doorlock';

    const determineControlStatus = (control: Control): boolean => {
        try {
            if (isLight(control)) return Boolean(control.value?.on_off);
            if (isDoorLock(control)) return !Boolean(control.value?.locked);
            if (isHeating(control)) return ((control.value as TemperatureControl)?.temperature ?? 0) > 0;
            if (isAudio(control)) return ((control.value as AudioControl)?.volume ?? 0) > 0;
        } catch {
            return false;
        }
        return false;
    };

    const handleSliderChange = useCallback((control: Control, newValue: number | number[]) => {
        const numericValue = Array.isArray(newValue) ? newValue[0] : newValue;
        const key = String(control.id);

        if (sliderTimerRef.current[key]) {
            clearTimeout(sliderTimerRef.current[key]);
        }

        sliderTimerRef.current[key] = window.setTimeout(() => {
            let updatedValue: ControlValue;

            switch (control.type) {
                case 'light': {
                    const current = (control.value ?? {}) as LightControl;
                    updatedValue = {
                        ...current,
                        brightness: Math.round(numericValue),
                        on_off: current.on_off ?? false,
                    };
                    break;
                }
                case 'heating': {
                    updatedValue = { temperature: Number(numericValue) } as TemperatureControl;
                    break;
                }
                case 'audio': {
                    const current = (control.value ?? {}) as AudioControl;
                    updatedValue = { ...current, volume: Math.round(numericValue) };
                    break;
                }
                default:
                    return;
            }

            updateControl.mutate({ ...(control as any), value: updatedValue } as any);
        }, 300);
    }, [updateControl]);

    const createDeviceFromControl = (control: Control): UIDevice => {
        const baseName = control.name ?? `${control.type} ${control.id}`;
        const status = determineControlStatus(control);

        if (isLight(control)) {
            return {
                id: String(control.id),
                type: 'light',
                name: baseName,
                status,
                brightness: (control.value as LightControl)?.brightness,
                rawControl: control
            };
        }
        if (isHeating(control)) {
            return {
                id: String(control.id),
                type: 'temperature',
                name: baseName,
                status,
                value: (control.value as TemperatureControl)?.temperature,
                rawControl: control
            };
        }
        if (isAudio(control)) {
            return {
                id: String(control.id),
                type: 'music',
                name: baseName,
                status,
                volume: (control.value as AudioControl)?.volume,
                rawControl: control
            };
        }
        if (isDoorLock(control)) {
            return {
                id: String(control.id),
                type: 'lock',
                name: baseName,
                status,
                rawControl: control
            };
        }
        return {
            id: String(control.id),
            type: control.type,
            name: baseName,
            status,
            rawControl: control
        };
    };

    const deviceData = useMemo(() => {
        const floorsMap: Record<string, { floor: string; rooms: any[] }> = {};
        floors.forEach(f => {
            floorsMap[String(f.id)] = {floor: f.name, rooms: []};
        });
        floorsMap['unknown'] = floorsMap['unknown'] || {floor: 'Overige', rooms: []};

        const controlsByRoom = controls.reduce<Record<number, Control[]>>((acc, ctrl) => {
            if (!acc[ctrl.room]) acc[ctrl.room] = [];
            acc[ctrl.room].push(ctrl);
            return acc;
        }, {});

        const seenRooms = new Set<number>();

        rooms.forEach(r => {
            const roomControls = (controlsByRoom[r.id] || []).map(createDeviceFromControl);
            const floorKey = r.floor ? String(r.floor) : 'unknown';
            floorsMap[floorKey] = floorsMap[floorKey] || {floor: String(r.floor ?? 'Overige'), rooms: []};
            floorsMap[floorKey].rooms.push({
                id: String(r.id),
                name: r.name,
                devices: roomControls
            });
            seenRooms.add(r.id);
        });

        Object.keys(controlsByRoom).forEach(roomIdStr => {
            const roomId = Number(roomIdStr);
            if (!seenRooms.has(roomId)) {
                const roomControls = (controlsByRoom[roomId] || []).map(createDeviceFromControl);
                floorsMap['unknown'].rooms.push({
                    id: `unknown-${roomId}`,
                    name: `Room ${roomId}`,
                    devices: roomControls
                });
            }
        });

        return Object.values(floorsMap).map(f => ({
            floor: f.floor,
            rooms: f.rooms
        }));
    }, [floors, rooms, controls]);

    const filteredData = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        return deviceData.map(floor => ({
            ...floor,
            rooms: floor.rooms.map(room => ({
                ...room,
                devices: room.devices.filter((device: UIDevice) => {
                    if (typeFilter !== 'all') {
                        const mapType = (t: string) => {
                            if (t === 'temperature') return 'heating';
                            if (t === 'music') return 'audio';
                            if (t === 'lock') return 'doorlock';
                            return t;
                        };
                        if (mapType(device.type) !== typeFilter) return false;
                    }

                    if (!q) return true;
                    if (device.name?.toLowerCase().includes(q)) return true;
                    return !!room.name?.toLowerCase().includes(q);

                })
            })).filter(room => room.devices.length > 0)
        })).filter(floor => floor.rooms.length > 0);
    }, [deviceData, searchTerm, typeFilter]);

    const handleToggle = useCallback((control: Control) => {
        if (!control) return;

        if (control.type === 'light') {
            const cur = (control.value ?? {}) as LightControl;
            const updated = {...cur, on_off: !Boolean(cur.on_off)} as ControlValue;
            updateControl.mutate({...(control as any), value: updated} as any);
        } else if (control.type === 'doorlock') {
            const cur = (control.value ?? {}) as DoorLockControl;
            const updated = {locked: !Boolean(cur.locked)} as ControlValue;
            updateControl.mutate({...(control as any), value: updated} as any);
        } else if (control.type === 'audio') {
            const cur = (control.value ?? {}) as AudioControl;
            const updated = {...cur, volume: (cur.volume ?? 0) > 0 ? 0 : 50} as ControlValue;
            updateControl.mutate({...(control as any), value: updated} as any);
        } else if (control.type === 'heating') {
            const cur = (control.value ?? {}) as TemperatureControl;
            const updated = {temperature: (cur.temperature ?? 16) > 16 ? 16 : 20} as ControlValue;
            updateControl.mutate({...(control as any), value: updated} as any);
        }
    }, [updateControl]);

    if (isLoadingControls) {
        return (
            <div className="p-6">
                <p className="text-muted-foreground">Loading controls...</p>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div>
                <h2 className="text-lg font-semibold text-foreground">Bedieningselementen</h2>
                <p className="text-muted-foreground">Lijst- en boomweergave van alle apparaten</p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
                <div className="relative flex-1 sm:max-w-md">
                    <Search
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"/>
                    <Input
                        placeholder="Zoek apparaten..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-white dark:bg-slate-800"
                    />
                </div>

                <div className="flex gap-2 items-center">
                    <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val as any)}>
                        <SelectTrigger className="w-44 bg-white dark:bg-slate-800">
                            <SelectValue placeholder="Filter op type"/>
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-slate-800">
                            <SelectItem value="all">Alle types</SelectItem>
                            <SelectItem value="light">Lampen</SelectItem>
                            <SelectItem value="heating">Verwarming</SelectItem>
                            <SelectItem value="audio">Audio</SelectItem>
                            <SelectItem value="doorlock">Deursloten</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Controls Tree */}
            <div className="space-y-4">
                {filteredData.map((floor, floorIndex) => (
                    <Card key={floorIndex} className="bg-white dark:bg-slate-900 border-gray-200 dark:border-zinc-700">
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-foreground">
                                <Home className="w-4 h-4"/>
                                {floor.floor}
                                <Badge variant="secondary" className="ml-auto">
                                    {floor.rooms.reduce((total: number, room: any) => total + room.devices.length, 0)} apparaten
                                </Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {floor.rooms.map((room: any) => (
                                    <Collapsible
                                        key={room.id}
                                        open={expandedRooms.includes(String(room.id))}
                                        onOpenChange={() => toggleRoom(String(room.id))}
                                    >
                                        <CollapsibleTrigger asChild>
                                            <Button variant="ghost" className="w-full justify-start p-2 h-auto">
                                                {expandedRooms.includes(String(room.id)) ? (
                                                    <ChevronDown className="w-4 h-4 mr-2"/>
                                                ) : (
                                                    <ChevronRight className="w-4 h-4 mr-2"/>
                                                )}
                                                <span className="font-medium text-foreground">{room.name}</span>
                                                <Badge variant="outline" className="ml-auto">
                                                    {room.devices.length}
                                                </Badge>
                                            </Button>
                                        </CollapsibleTrigger>
                                        <CollapsibleContent className="ml-6 mt-2 space-y-2">
                                            {room.devices.map((device: UIDevice) => {
                                                const Icon = getDeviceIcon(device.type);
                                                const control: Control | undefined = device.rawControl;
                                                return (
                                                    <div
                                                        key={device.id}
                                                        className="p-3 border rounded-lg bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-zinc-700"
                                                    >
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div className="flex items-center gap-3">
                                                                <Icon
                                                                    className={`${getStatusColor(device.type, device.status)} w-4 h-4`}/>
                                                                <div>
                                                                    <p className="font-medium text-sm text-foreground">{device.name}</p>
                                                                    <p className="text-xs text-muted-foreground">{device.location ?? ''}</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant={device.status ? "default" : "secondary"}
                                                                       className="text-xs">
                                                                    {device.status ? 'Aan' : 'Uit'}
                                                                </Badge>
                                                                <Switch
                                                                    checked={Boolean(device.status)}
                                                                    onCheckedChange={() => {
                                                                        if (!control) return;
                                                                        handleToggle(control);
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>

                                                        {/* sliders only */}
                                                        <div className="space-y-2">
                                                            {device.type === 'light' && device.brightness !== undefined && control && (
                                                                <div>
                                                                    <label className="text-xs text-muted-foreground">
                                                                        Helderheid: {device.brightness}%
                                                                    </label>
                                                                    <Slider
                                                                        value={[device.brightness]}
                                                                        max={100}
                                                                        step={1}
                                                                        className="mt-1"
                                                                        onValueChange={(val) => {
                                                                            if (!control) return;
                                                                            handleSliderChange(control, val);
                                                                        }}
                                                                    />
                                                                </div>
                                                            )}

                                                            {device.type === 'temperature' && device.value !== undefined && control && (
                                                                <div>
                                                                    <label className="text-xs text-muted-foreground">
                                                                        Temperatuur: {device.value}°C
                                                                    </label>
                                                                    <Slider
                                                                        value={[device.value]}
                                                                        min={10}
                                                                        max={30}
                                                                        step={0.5}
                                                                        className="mt-1"
                                                                        onValueChange={(val) => {
                                                                            if (!control) return;
                                                                            handleSliderChange(control, val);
                                                                        }}
                                                                    />
                                                                </div>
                                                            )}

                                                            {device.type === 'music' && device.volume !== undefined && control && (
                                                                <div>
                                                                    <label
                                                                        className="text-xs text-muted-foreground flex items-center gap-1">
                                                                        <Volume2 className="w-3 h-3"/>
                                                                        Volume: {device.volume}%
                                                                    </label>
                                                                    <Slider
                                                                        value={[device.volume]}
                                                                        max={100}
                                                                        step={1}
                                                                        className="mt-1"
                                                                        onValueChange={(val) => {
                                                                            if (!control) return;
                                                                            handleSliderChange(control, val);
                                                                        }}
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </CollapsibleContent>
                                    </Collapsible>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {filteredData.length === 0 && (
                <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-zinc-700">
                    <CardContent className="p-8 text-center">
                        <p className="text-muted-foreground">
                            Geen apparaten gevonden voor "{searchTerm}"
                        </p>
                        <Button variant="outline" onClick={() => setSearchTerm('')} className="mt-4">
                            Zoekfilter wissen
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};
