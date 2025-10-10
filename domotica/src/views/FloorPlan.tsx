import React, {useState} from 'react';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import {Switch} from '@/components/ui/switch';
import {Slider} from '@/components/ui/slider';
import {Layers, Lightbulb, Lock, Music, Plus, Settings, Thermometer} from 'lucide-react';
import {useAuth} from '@/contexts/AuthContext';
import {useCreateFloor, useDeleteFloor, useFloors, useUpdateFloor} from "@/hooks/floors/useFloor.tsx";

const floors = [
    {id: '1', name: 'Ground Floor'},
    {id: '2', name: 'First Floor'},
    {id: '3', name: 'Attic'},
];

const roomsByFloor = {
    '1': [
        {id: 'living', name: 'Living Room', x: 20, y: 20, width: 45, height: 35},
        {id: 'kitchen', name: 'Kitchen', x: 65, y: 20, width: 30, height: 35},
        {id: 'hallway', name: 'hallway', x: 20, y: 55, width: 75, height: 10},
        {id: 'room1', name: 'room1', x: 20, y: 65, width: 20, height: 30},
    ],
    '2': [
        {id: 'bedroom1', name: 'Bedroom 1', x: 20, y: 15, width: 35, height: 35},
        {id: 'bedroom2', name: 'Bedroom 2', x: 55, y: 15, width: 35, height: 35},
    ],
    '3': [{id: 'storage', name: 'Storage', x: 20, y: 20, width: 75, height: 75}],
};

const devicesByRoom = {
    living: [
        {id: 'light1', type: 'light', name: 'Ceiling Lamp', status: true, brightness: 80},
        {id: 'temp1', type: 'temperature', name: 'Thermostat', status: true, value: 21},
    ],
    kitchen: [{id: 'light2', type: 'light', name: 'Kitchen Light', status: false, brightness: 60}],
    bedroom1: [{id: 'lock1', type: 'lock', name: 'Balcony Door', status: false}],
};

// --- Helper ---
const getDeviceIcon = (type: string) => {
    switch (type) {
        case 'light':
            return Lightbulb;
        case 'temperature':
            return Thermometer;
        case 'music':
            return Music;
        case 'lock':
            return Lock;
        default:
            return Settings;
    }
};

export const FloorPlan: React.FC = () => {
    const {user} = useAuth();
    const isAdmin = user?.role === 'admin';

    const {data: floors, isLoading, error} = useFloors();
    const createFloor = useCreateFloor();
    const updateFloor = useUpdateFloor();
    const deleteFloor = useDeleteFloor();


    const [selectedFloor, setSelectedFloor] = useState('1');
    const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

    const currentRooms = roomsByFloor[selectedFloor as keyof typeof roomsByFloor] || [];
    const handleAddDevice = () => alert('Admin: Add new device');
    const handleEditDevice = (id: string) => alert(`Admin: Edit device ${id}`);
    const handleAddRoom = () => alert('Admin: Add new room');

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2>Floor Plan</h2>
                    <p className="text-muted-foreground">Control your devices on the interactive floor map</p>
                </div>

                <div className="flex items-center gap-2 lg:gap-3">
                    <Layers className="w-4 h-4"/>
                    <Select value={selectedFloor} onValueChange={setSelectedFloor}>
                        <SelectTrigger className="w-40 lg:w-48">
                            <SelectValue/>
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

            {/* Admin-only button */}
            {isAdmin && (
                <Button variant="outline" onClick={handleAddRoom} className="mb-2">
                    <Plus className="w-4 h-4 mr-2"/>
                    Add Room
                </Button>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                {/* Floor Map */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>{floors.find((f) => f.id === selectedFloor)?.name}</CardTitle>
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
                                                {devicesByRoom[room.id as keyof typeof devicesByRoom] && (
                                                    <div className="flex justify-center gap-1 mt-1">
                                                        {devicesByRoom[room.id as keyof typeof devicesByRoom].map((device) => {
                                                            const Icon = getDeviceIcon(device.type);
                                                            return (
                                                                <Icon
                                                                    key={device.id}
                                                                    className={`w-3 h-3 ${device.status ? 'text-green-600' : 'text-gray-400'}`}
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
                                    {devicesByRoom[selectedRoom as keyof typeof devicesByRoom]?.map((device) => {
                                        const Icon = getDeviceIcon(device.type);
                                        return (
                                            <div key={device.id} className="p-3 border rounded-lg">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Icon className="w-4 h-4"/>
                                                        <span className="text-sm font-medium">{device.name}</span>
                                                    </div>

                                                    {/* ✅ All users can toggle devices */}
                                                    <Switch checked={device.status}/>
                                                </div>

                                                {/* ✅ All users can use sliders */}
                                                {device.type == 'light' && device.brightness !== undefined && (
                                                    <div className="space-y-2">
                                                        <label className="text-xs text-muted-foreground">
                                                            Brightness: {device.brightness}%
                                                        </label>
                                                        <Slider value={[device.brightness]} max={100} step={1}/>
                                                    </div>
                                                )}

                                                {device.type === 'temperature' && device.value !== undefined && (
                                                    <div className="space-y-2">
                                                        <label className="text-xs text-muted-foreground">
                                                            Temperature: {device.value}°C
                                                        </label>
                                                        <Slider value={[device.value]} min={15} max={25} step={0.5}/>
                                                    </div>
                                                )}

                                                {/* 🛠️ Only admins can edit devices */}
                                                {isAdmin && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleEditDevice(device.id)}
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

                                {/* ➕ Only admins can add devices */}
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
        </div>
    );
};
