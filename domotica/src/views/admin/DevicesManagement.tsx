import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Lightbulb, Thermometer, Music, DoorOpen, Wifi, WifiOff, Settings } from 'lucide-react';

interface Device {
    id: string;
    name: string;
    type: 'light' | 'temperature' | 'music' | 'door' | 'other';
    roomId: string;
    roomName: string;
    isOnline: boolean;
    isActive: boolean;
    batteryLevel?: number;
    lastSeen: string;
}

// Mock API function
const fetchDevices = async (): Promise<Device[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    return [
        {
            id: '1',
            name: 'Plafondlamp woonkamer',
            type: 'light',
            roomId: '1',
            roomName: 'Woonkamer',
            isOnline: true,
            isActive: true,
            lastSeen: '2 minuten geleden',
        },
        {
            id: '2',
            name: 'Thermostaat hoofdslaapkamer',
            type: 'temperature',
            roomId: '2',
            roomName: 'Hoofdslaapkamer',
            isOnline: true,
            isActive: true,
            batteryLevel: 78,
            lastSeen: '5 minuten geleden',
        },
        {
            id: '3',
            name: 'Sonos keuken',
            type: 'music',
            roomId: '3',
            roomName: 'Keuken',
            isOnline: false,
            isActive: true,
            lastSeen: '2 uur geleden',
        },
        {
            id: '4',
            name: 'Smart lock voordeur',
            type: 'door',
            roomId: '1',
            roomName: 'Hal',
            isOnline: true,
            isActive: true,
            batteryLevel: 45,
            lastSeen: '1 minuut geleden',
        },
        {
            id: '5',
            name: 'Spots badkamer',
            type: 'light',
            roomId: '4',
            roomName: 'Badkamer',
            isOnline: true,
            isActive: false,
            lastSeen: '3 minuten geleden',
        },
    ];
};

const getDeviceIcon = (type: Device['type']) => {
    const icons = {
        light: Lightbulb,
        temperature: Thermometer,
        music: Music,
        door: DoorOpen,
        other: Settings,
    };
    return icons[type];
};

const getDeviceTypeLabel = (type: Device['type']): string => {
    const labels = {
        light: 'Verlichting',
        temperature: 'Temperatuur',
        music: 'Muziek',
        door: 'Deur',
        other: 'Overig',
    };
    return labels[type];
};

const getDeviceTypeColor = (type: Device['type']): string => {
    const colors = {
        light: 'bg-yellow-100 text-yellow-800',
        temperature: 'bg-red-100 text-red-800',
        music: 'bg-purple-100 text-purple-800',
        door: 'bg-blue-100 text-blue-800',
        other: 'bg-gray-100 text-gray-800',
    };
    return colors[type];
};

export const DevicesManagement: React.FC = () => {
    const { data: devices, isLoading, error } = useQuery({
        queryKey: ['devices'],
        queryFn: fetchDevices,
    });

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
                <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Nieuw apparaat
                </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Input
                    placeholder="Zoek apparaten..."
                    className="sm:max-w-xs"
                />
                <Select>
                    <SelectTrigger className="sm:w-48">
                        <SelectValue placeholder="Alle types" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Alle types</SelectItem>
                        <SelectItem value="light">Verlichting</SelectItem>
                        <SelectItem value="temperature">Temperatuur</SelectItem>
                        <SelectItem value="music">Muziek</SelectItem>
                        <SelectItem value="door">Deur</SelectItem>
                    </SelectContent>
                </Select>
                <Select>
                    <SelectTrigger className="sm:w-48">
                        <SelectValue placeholder="Alle ruimten" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Alle ruimten</SelectItem>
                        <SelectItem value="1">Woonkamer</SelectItem>
                        <SelectItem value="2">Hoofdslaapkamer</SelectItem>
                        <SelectItem value="3">Keuken</SelectItem>
                        <SelectItem value="4">Badkamer</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-20 w-full" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {devices?.map((device) => {
                        const DeviceIcon = getDeviceIcon(device.type);
                        return (
                            <Card key={device.id} className={`transition-all hover:shadow-md ${!device.isActive ? 'opacity-60' : ''}`}>
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <DeviceIcon className="w-5 h-5" />
                                            <div>
                                                <CardTitle className="text-base">{device.name}</CardTitle>
                                                <CardDescription>{device.roomName}</CardDescription>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <Badge className={getDeviceTypeColor(device.type)}>
                                                {getDeviceTypeLabel(device.type)}
                                            </Badge>
                                            {device.isOnline ? (
                                                <Wifi className="w-4 h-4 text-green-600" />
                                            ) : (
                                                <WifiOff className="w-4 h-4 text-red-600" />
                                            )}
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-muted-foreground">Status</span>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={device.isOnline ? 'default' : 'destructive'}>
                                                    {device.isOnline ? 'Online' : 'Offline'}
                                                </Badge>
                                                <Badge variant={device.isActive ? 'default' : 'secondary'}>
                                                    {device.isActive ? 'Actief' : 'Inactief'}
                                                </Badge>
                                            </div>
                                        </div>

                                        {device.batteryLevel !== undefined && (
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">Batterij</span>
                                                <span className={`text-sm font-medium ${
                                                    device.batteryLevel > 50 ? 'text-green-600' :
                                                        device.batteryLevel > 20 ? 'text-yellow-600' : 'text-red-600'
                                                }`}>
                          {device.batteryLevel}%
                        </span>
                                            </div>
                                        )}

                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-muted-foreground">Laatst gezien</span>
                                            <span className="text-sm">{device.lastSeen}</span>
                                        </div>

                                        <div className="flex gap-2 pt-2">
                                            <Button variant="outline" size="sm" className="flex-1">
                                                <Settings className="w-3 h-3 mr-1" />
                                                Configureren
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {devices && devices.length === 0 && (
                <div className="text-center py-12">
                    <Settings className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3>Geen apparaten gevonden</h3>
                    <p className="text-muted-foreground mb-4">
                        Voeg uw eerste apparaat toe om te beginnen.
                    </p>
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Eerste apparaat toevoegen
                    </Button>
                </div>
            )}
        </div>
    );
};