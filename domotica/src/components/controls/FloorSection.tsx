import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Home} from 'lucide-react';
import {RoomSection} from './RoomSection';
import type {Control} from '@/types';

interface FloorSectionProps {
    floor: {
        floor: string;
        rooms: any[];
    };
    expandedRooms: string[];
    onRoomToggle: (roomId: string) => void;
    onDeviceToggle: (control: Control) => void;
    onDeviceSliderChange: (control: Control, value: number) => void;
    favorites?: any;
}

export const FloorSection = ({
                                 floor,
                                 expandedRooms,
                                 onRoomToggle,
                                 onDeviceToggle,
                                 onDeviceSliderChange,
                                 favorites
                             }: FloorSectionProps) => {
    const totalDevices = floor.rooms.reduce((total, room) => total + room.devices.length, 0);

    return (
        <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-zinc-700">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-foreground">
                    <Home className="w-4 h-4"/>
                    {floor.floor}
                    <Badge variant="secondary" className="ml-auto">
                        {totalDevices} apparaten
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {floor.rooms.map((room) => (
                        <RoomSection
                            key={room.id}
                            room={room}
                            isExpanded={expandedRooms.includes(room.id)}
                            onToggle={onRoomToggle}
                            onDeviceToggle={onDeviceToggle}
                            onDeviceSliderChange={onDeviceSliderChange}
                            favorites={favorites}
                        />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};