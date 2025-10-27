import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {RoomVisual} from './RoomVisual';

interface FloorPlanVisualProps {
    floorName?: string;
    rooms: any[];
    controlsByRoom: Record<number, any[]>;
    selectedRoom: number | null;
    getControlStatus: (control: any) => boolean;
    onRoomClick: (e: React.MouseEvent, room: any) => void;
    onRoomDoubleClick: (e: React.MouseEvent, room: any) => void;
    onControlClick: (control: any) => void;
}

export function FloorPlanVisual({
                                    floorName,
                                    rooms,
                                    controlsByRoom,
                                    selectedRoom,
                                    getControlStatus,
                                    onRoomClick,
                                    onRoomDoubleClick,
                                    onControlClick,
                                }: FloorPlanVisualProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{floorName || 'Floor Plan'}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="relative h-96 rounded-lg border-2 border-dashed border-border bg-background">
                    {rooms.map(room => (
                        <RoomVisual
                            key={room.id}
                            room={room}
                            controls={controlsByRoom[room.id] ?? []}
                            isSelected={selectedRoom === room.id}
                            getControlStatus={getControlStatus}
                            onRoomClick={onRoomClick}
                            onRoomDoubleClick={onRoomDoubleClick}
                            onControlClick={onControlClick}
                        />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}