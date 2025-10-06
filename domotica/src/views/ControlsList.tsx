import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

import {
    Lightbulb,
    Thermometer,
    Music,
    Lock,
    Search,
    Filter,
    ChevronDown,
    ChevronRight,
    Volume2,
    Home
} from 'lucide-react';

export const ControlsList: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedRooms, setExpandedRooms] = useState<string[]>(['living', 'kitchen']);

    const toggleRoom = (roomId: string) => {
        setExpandedRooms(prev =>
            prev.includes(roomId)
                ? prev.filter(id => id !== roomId)
                : [...prev, roomId]
        );
    };

    const deviceData = [
        {
            floor: 'Begane grond',
            rooms: [
                {
                    id: 'living',
                    name: 'Woonkamer',
                    devices: [
                        { id: 'light1', type: 'light', name: 'Plafondlamp', status: true, brightness: 80, location: 'Midden' },
                        { id: 'light2', type: 'light', name: 'Leeslamp', status: false, brightness: 60, location: 'Hoek' },
                        { id: 'temp1', type: 'temperature', name: 'Thermostaat', status: true, value: 21, location: 'Muur' },
                        { id: 'music1', type: 'music', name: 'Speakers', status: false, volume: 45, location: 'TV-meubel' },
                        { id: 'lock1', type: 'lock', name: 'Tuindeur', status: false, location: 'Achterkant' },
                    ]
                },
                {
                    id: 'kitchen',
                    name: 'Keuken',
                    devices: [
                        { id: 'light3', type: 'light', name: 'Keukenverlichting', status: true, brightness: 100, location: 'Plafond' },
                        { id: 'light4', type: 'light', name: 'Onderkast LED', status: true, brightness: 70, location: 'Werkblad' },
                        { id: 'temp2', type: 'temperature', name: 'Temperatuur', status: true, value: 19, location: 'Muur' },
                    ]
                },
                {
                    id: 'hall',
                    name: 'Gang',
                    devices: [
                        { id: 'light5', type: 'light', name: 'Gangverlichting', status: false, brightness: 50, location: 'Plafond' },
                        { id: 'lock2', type: 'lock', name: 'Voordeur', status: true, location: 'Ingang' },
                    ]
                }
            ]
        },
        {
            floor: 'Eerste verdieping',
            rooms: [
                {
                    id: 'bedroom1',
                    name: 'Slaapkamer 1',
                    devices: [
                        { id: 'light6', type: 'light', name: 'Plafondlamp', status: false, brightness: 40, location: 'Midden' },
                        { id: 'light7', type: 'light', name: 'Nachtkastje lamp', status: true, brightness: 20, location: 'Bed' },
                        { id: 'temp3', type: 'temperature', name: 'Slaapkamer temp.', status: true, value: 18, location: 'Muur' },
                        { id: 'music2', type: 'music', name: 'Bluetooth speaker', status: false, volume: 30, location: 'Nachtkastje' },
                    ]
                },
                {
                    id: 'bedroom2',
                    name: 'Slaapkamer 2',
                    devices: [
                        { id: 'light8', type: 'light', name: 'Kinderkamer lamp', status: false, brightness: 60, location: 'Plafond' },
                        { id: 'temp4', type: 'temperature', name: 'Kinderkamer temp.', status: true, value: 20, location: 'Muur' },
                    ]
                },
                {
                    id: 'bathroom',
                    name: 'Badkamer',
                    devices: [
                        { id: 'light9', type: 'light', name: 'Spiegelverlichting', status: true, brightness: 90, location: 'Spiegel' },
                        { id: 'light10', type: 'light', name: 'Doucheverlichting', status: false, brightness: 80, location: 'Douche' },
                        { id: 'temp5', type: 'temperature', name: 'Vloerverwarming', status: true, value: 24, location: 'Vloer' },
                    ]
                }
            ]
        }
    ];

    const getDeviceIcon = (type: string) => {
        switch (type) {
            case 'light': return Lightbulb;
            case 'temperature': return Thermometer;
            case 'music': return Music;
            case 'lock': return Lock;
            default: return Lightbulb;
        }
    };

    const getStatusColor = (type: string, status: boolean) => {
        if (!status) return 'text-gray-400';
        switch (type) {
            case 'light': return 'text-yellow-500';
            case 'temperature': return 'text-blue-500';
            case 'music': return 'text-green-500';
            case 'lock': return status ? 'text-red-500' : 'text-green-500';
            default: return 'text-gray-500';
        }
    };

    const filteredData = deviceData.map(floor => ({
        ...floor,
        rooms: floor.rooms.map(room => ({
            ...room,
            devices: room.devices.filter(device =>
                device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                room.name.toLowerCase().includes(searchTerm.toLowerCase())
            )
        })).filter(room => room.devices.length > 0)
    })).filter(floor => floor.rooms.length > 0);

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div>
                <h2>Bedieningselementen</h2>
                <p className="text-muted-foreground">
                    Lijst- en boomweergave van alle apparaten
                </p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
                <div className="relative flex-1 sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Zoek apparaten..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Button variant="outline" className="sm:w-auto">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                </Button>
            </div>

            {/* Controls Tree */}
            <div className="space-y-4">
                {filteredData.map((floor, floorIndex) => (
                    <Card key={floorIndex}>
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2">
                                <Home className="w-4 h-4" />
                                {floor.floor}
                                <Badge variant="secondary" className="ml-auto">
                                    {floor.rooms.reduce((total, room) => total + room.devices.length, 0)} apparaten
                                </Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {floor.rooms.map((room) => (
                                    <Collapsible
                                        key={room.id}
                                        open={expandedRooms.includes(room.id)}
                                        onOpenChange={() => toggleRoom(room.id)}
                                    >
                                        <CollapsibleTrigger asChild>
                                            <Button variant="ghost" className="w-full justify-start p-2 h-auto">
                                                {expandedRooms.includes(room.id) ? (
                                                    <ChevronDown className="w-4 h-4 mr-2" />
                                                ) : (
                                                    <ChevronRight className="w-4 h-4 mr-2" />
                                                )}
                                                <span className="font-medium">{room.name}</span>
                                                <Badge variant="outline" className="ml-auto">
                                                    {room.devices.length}
                                                </Badge>
                                            </Button>
                                        </CollapsibleTrigger>
                                        <CollapsibleContent className="ml-6 mt-2 space-y-2">
                                            {room.devices.map((device) => {
                                                const Icon = getDeviceIcon(device.type);
                                                return (
                                                    <div key={device.id} className="p-3 border rounded-lg bg-gray-50">
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div className="flex items-center gap-3">
                                                                <Icon className={`w-4 h-4 ${getStatusColor(device.type, device.status)}`} />
                                                                <div>
                                                                    <p className="font-medium text-sm">{device.name}</p>
                                                                    <p className="text-xs text-muted-foreground">{device.location}</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Badge variant={device.status ? "default" : "secondary"} className="text-xs">
                                                                    {device.status ? 'Aan' : 'Uit'}
                                                                </Badge>
                                                                <Switch checked={device.status} />
                                                            </div>
                                                        </div>

                                                        {device.status && (
                                                            <div className="space-y-2">
                                                                {device.type === 'light' && device.brightness !== undefined && (
                                                                    <div>
                                                                        <label className="text-xs text-muted-foreground">
                                                                            Helderheid: {device.brightness}%
                                                                        </label>
                                                                        <Slider value={[device.brightness]} max={100} step={1} className="mt-1" />
                                                                    </div>
                                                                )}

                                                                {device.type === 'temperature' && device.value !== undefined && (
                                                                    <div>
                                                                        <label className="text-xs text-muted-foreground">
                                                                            Temperatuur: {device.value}°C
                                                                        </label>
                                                                        <Slider value={[device.value]} min={15} max={25} step={0.5} className="mt-1" />
                                                                    </div>
                                                                )}

                                                                {device.type === 'music' && device.volume !== undefined && (
                                                                    <div>
                                                                        <label className="text-xs text-muted-foreground flex items-center gap-1">
                                                                            <Volume2 className="w-3 h-3" />
                                                                            Volume: {device.volume}%
                                                                        </label>
                                                                        <Slider value={[device.volume]} max={100} step={1} className="mt-1" />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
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
                <Card>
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