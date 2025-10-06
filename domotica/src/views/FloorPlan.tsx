import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
    Lightbulb,
    Thermometer,
    Music,
    Lock,
    Volume2,
    Layers
} from 'lucide-react';

export const FloorPlan: React.FC = () => {
    const [selectedFloor, setSelectedFloor] = useState('1');
    const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

    const floors = [
        { id: '1', name: 'Begane grond' },
        { id: '2', name: 'Eerste verdieping' },
        { id: '3', name: 'Zolder' },
    ];

    const rooms = {
        '1': [
            { id: 'living', name: 'Woonkamer', x: 20, y: 20, width: 45, height: 35 },
            { id: 'kitchen', name: 'Keuken', x: 65, y: 20, width: 30, height: 35 },
            { id: 'hall', name: 'Gang', x: 20, y: 55, width: 75, height: 15 },
            { id: 'toilet', name: 'Toilet', x: 75, y: 70, width: 20, height: 20 },
        ],
        '2': [
            { id: 'bedroom1', name: 'Slaapkamer 1', x: 20, y: 15, width: 35, height: 35 },
            { id: 'bedroom2', name: 'Slaapkamer 2', x: 55, y: 15, width: 35, height: 35 },
            { id: 'Hall', name: 'Gang', x: 20, y: 50, width: 70, height: 10 },
            { id: 'bathroom', name: 'Badkamer', x: 20, y: 60, width: 30, height: 35 },
        ],
        '3': [
            { id: 'storage', name: 'Opslag', x: 20, y: 20, width: 75, height: 75 },
        ],
    };

    const devicesByRoom = {
        living: [
            { id: 'light1', type: 'light', name: 'Plafondlamp', status: true, brightness: 80 },
            { id: 'temp1', type: 'temperature', name: 'Thermostaat', status: true, value: 21 },
            { id: 'music1', type: 'music', name: 'Speakers', status: false, volume: 45 },
        ],
        kitchen: [
            { id: 'light2', type: 'light', name: 'Keukenverlichting', status: true, brightness: 100 },
            { id: 'temp2', type: 'temperature', name: 'Temperatuur', status: true, value: 19 },
        ],
        bedroom1: [
            { id: 'light3', type: 'light', name: 'Bedlamp', status: false, brightness: 60 },
            { id: 'temp3', type: 'temperature', name: 'Slaapkamer temp.', status: true, value: 18 },
            { id: 'lock1', type: 'lock', name: 'Balkon deur', status: false },
        ],
    };

    const currentRooms = rooms[selectedFloor as keyof typeof rooms] || [];

    const getDeviceIcon = (type: string) => {
        switch (type) {
            case 'light': return Lightbulb;
            case 'temperature': return Thermometer;
            case 'music': return Music;
            case 'lock': return Lock;
            default: return Lightbulb;
        }
    };

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Plattegrond</h2>
                    <p className="text-muted-foreground">
                        Bedien apparaten via de interactieve plattegrond
                    </p>
                </div>

                <div className="flex items-center gap-2 lg:gap-3">
                    <Layers className="w-4 h-4" />
                    <Select value={selectedFloor} onValueChange={setSelectedFloor}>
                        <SelectTrigger className="w-40 lg:w-48">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {floors.map((floor) => (
                                <SelectItem key={floor.id} value={floor.id}>
                                    {floor.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                {/* Floor Plan */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                {floors.find(f => f.id === selectedFloor)?.name}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="relative bg-gray-50 h-64 lg:h-96 rounded-lg border-2 border-dashed border-gray-300">
                                {/* Room rectangles */}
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
                                        <div className="p-2 h-full flex items-center justify-center">
                                            <div className="text-center">
                                                <p className="text-sm font-medium">{room.name}</p>
                                                {devicesByRoom[room.id as keyof typeof devicesByRoom] && (
                                                    <div className="flex justify-center gap-1 mt-1">
                                                        {devicesByRoom[room.id as keyof typeof devicesByRoom].map((device) => {
                                                            const Icon = getDeviceIcon(device.type);
                                                            return (
                                                                <Icon
                                                                    key={device.id}
                                                                    className={`w-3 h-3 ${
                                                                        device.status ? 'text-green-600' : 'text-gray-400'
                                                                    }`}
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
                                <CardTitle>
                                    {currentRooms.find(r => r.id === selectedRoom)?.name}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {devicesByRoom[selectedRoom as keyof typeof devicesByRoom]?.map((device) => {
                                        const Icon = getDeviceIcon(device.type);
                                        return (
                                            <div key={device.id} className="p-3 border rounded-lg">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className="w-4 h-4" />
                                                        <span className="text-sm font-medium">{device.name}</span>
                                                    </div>
                                                    <Switch checked={device.status} />
                                                </div>

                                                {device.type === 'light' && device.brightness && (
                                                    <div className="space-y-2">
                                                        <label className="text-xs text-muted-foreground">
                                                            Helderheid: {device.brightness}%
                                                        </label>
                                                        <Slider value={[device.brightness]} max={100} step={1} />
                                                    </div>
                                                )}

                                                {device.type === 'temperature' && device.value && (
                                                    <div className="space-y-2">
                                                        <label className="text-xs text-muted-foreground">
                                                            Temperatuur: {device.value}°C
                                                        </label>
                                                        <Slider value={[device.value]} min={15} max={25} step={0.5} />
                                                    </div>
                                                )}

                                                {device.type === 'music' && 'volume' in device && device.volume !== undefined && (
                                                    <div className="space-y-2">
                                                        <label className="text-xs text-muted-foreground flex items-center gap-1">
                                                            <Volume2 className="w-3 h-3" />
                                                            Volume: {device.volume}%
                                                        </label>
                                                        <Slider value={[device.volume]} max={100} step={1} />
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
                                <p className="text-muted-foreground">
                                    Selecteer een ruimte op de plattegrond om apparaten te bedienen
                                </p>
                            </CardContent>
                        </Card>
                    )}

                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Snelle Acties</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Button variant="outline" className="w-full justify-start">
                                    <Lightbulb className="w-4 h-4 mr-2" />
                                    Alle lichten uit
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <Lock className="w-4 h-4 mr-2" />
                                    Huis afsluiten
                                </Button>
                                <Button variant="outline" className="w-full justify-start">
                                    <Thermometer className="w-4 h-4 mr-2" />
                                    Temperatuur verlagen
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};