import React from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Edit2, Layers, Trash2} from 'lucide-react';
import type {Room} from '@/types';

interface RoomCardProps {
    room: Room;
    onEdit: (room: Room) => void;
    onDelete: (id: number) => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, onEdit, onDelete }) => (
    <Card>
        <CardHeader>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                        <Layers className="w-5 h-5"/>
                    </div>
                    <div>
                        <CardTitle className="text-lg">{room.name}</CardTitle>
                        <CardDescription>{room.description}</CardDescription>
                    </div>
                </div>
                <div className="flex gap-1">
                    <Button variant="outline" size="sm" onClick={() => onEdit(room)}>
                        <Edit2 className="w-4 h-4"/>
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onDelete(room.id)}>
                        <Trash2 className="w-4 h-4"/>
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <p className="text-muted-foreground">Afmetingen</p>
                    <p>{room.width} × {room.height} meter</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Positie</p>
                    <p>({room.x}, {room.y})</p>
                </div>
            </div>
        </CardContent>
    </Card>
);