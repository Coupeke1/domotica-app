import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {RoomVisual} from './RoomVisual';
import {Button} from '@/components/ui/button';
import {Star, StarOff} from 'lucide-react';
import React from "react";

interface FloorPlanVisualProps {
    floorName?: string;
    rooms: any[];
    controlsByRoom: Record<number, any[]>;
    selectedRoom: number | null;
    getControlStatus: (control: any) => boolean;
    onRoomClick: (e: React.MouseEvent, room: any) => void;
    onRoomDoubleClick: (e: React.MouseEvent, room: any) => void;
    onControlClick: (control: any) => void;
    favorites?: any;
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
                                    favorites
                                }: FloorPlanVisualProps) {

    const favoriteControlsInFloor = rooms.flatMap(room =>
        (controlsByRoom[room.id] || []).filter(control =>
            favorites?.isFavorite(control.id)
        )
    );

    const hasFavorites = favoriteControlsInFloor.length > 0;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{floorName || 'Plattegrond'}</CardTitle>

                {hasFavorites && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            favoriteControlsInFloor.forEach(control =>
                                favorites.removeFavorite(control.id)
                            );
                        }}
                        className="flex items-center gap-2"
                    >
                        <StarOff className="w-4 h-4"/>
                        Verwijder favorieten
                    </Button>
                )}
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
                            favorites={favorites}
                        />
                    ))}
                </div>

                {hasFavorites && (
                    <div
                        className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                            <Star className="w-4 h-4 fill-blue-500 text-blue-500"/>
                            <span>{favoriteControlsInFloor.length} favoriet{favoriteControlsInFloor.length !== 1 ? 'en' : ''} op deze verdieping</span>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}