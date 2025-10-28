import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {ControlCard} from './ControlCard';
import {Badge} from '@/components/ui/badge';
import {Star, StarOff} from 'lucide-react';

interface RoomDetailsPanelProps {
    selectedRoom: number | null;
    rooms: any[];
    controlsByRoom: Record<number, any[]>;
    getControlStatus: (control: any) => boolean;
    onToggleControl: (control: any) => void;
    onSliderChange: (control: any, value: number) => void;
    onToggleAllLights: () => void;
    onSetAllHeatings: () => void;
    favorites?: any;
}

export function RoomDetailsPanel({
                                     selectedRoom,
                                     rooms,
                                     controlsByRoom,
                                     getControlStatus,
                                     onToggleControl,
                                     onSliderChange,
                                     onToggleAllLights,
                                     onSetAllHeatings,
                                     favorites
                                 }: RoomDetailsPanelProps) {
    if (!selectedRoom) {
        return (
            <Card>
                <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">Selecteer een ruimte om apparaten te bekijken en te
                        bedienen</p>
                </CardContent>
            </Card>
        );
    }

    const room = rooms.find(r => r.id === selectedRoom);
    const roomControls = controlsByRoom[selectedRoom] || [];

    const favoriteControlsInRoom = roomControls.filter(control =>
        favorites?.isFavorite(control.id)
    );

    const hasFavorites = favoriteControlsInRoom.length > 0;
    const hasControls = roomControls.length > 0;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        {room?.name}
                        <Badge variant="secondary">
                            {roomControls.length} apparaat{roomControls.length !== 1 ? 'en' : ''}
                        </Badge>
                    </CardTitle>
                </div>

                {hasFavorites && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            favoriteControlsInRoom.forEach(control =>
                                favorites.removeFavorite(control.id)
                            );
                        }}
                        className="flex items-center gap-2 h-8"
                    >
                        <StarOff className="w-3 h-3"/>
                        Verwijder favorieten
                    </Button>
                )}
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {/* Quick actions */}
                    <div className="flex gap-2">
                        <Button onClick={onToggleAllLights} size="sm">
                            Alle lampen aan/uit
                        </Button>
                        <Button onClick={onSetAllHeatings} size="sm">
                            Verwarming 20°C
                        </Button>
                    </div>

                    {/* Favorieten sectie */}
                    {hasFavorites && (
                        <div className="space-y-3">
                            <div
                                className="flex items-center gap-2 text-sm font-medium text-amber-600 dark:text-amber-400">
                                <Star className="w-4 h-4 fill-amber-400 text-amber-400"/>
                                Favorieten in deze kamer
                            </div>
                            {favoriteControlsInRoom.map(control => (
                                <ControlCard
                                    key={control.id}
                                    control={control}
                                    getControlStatus={getControlStatus}
                                    onToggle={onToggleControl}
                                    onSliderChange={onSliderChange}
                                    favorites={favorites}
                                    isFavorite={true}
                                />
                            ))}
                            {roomControls.length > favoriteControlsInRoom.length && (
                                <div className="border-t pt-3 mt-3">
                                    <div className="text-sm font-medium text-muted-foreground mb-2">
                                        Alle apparaten
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Alle controls */}
                    {hasControls ? (
                        roomControls
                            .filter(control => !favoriteControlsInRoom.includes(control))
                            .map(control => (
                                <ControlCard
                                    key={control.id}
                                    control={control}
                                    getControlStatus={getControlStatus}
                                    onToggle={onToggleControl}
                                    onSliderChange={onSliderChange}
                                    favorites={favorites}
                                    isFavorite={favorites?.isFavorite(control.id)}
                                />
                            ))
                    ) : (
                        <div className="text-center p-4 border border-dashed rounded-lg">
                            <p className="text-muted-foreground text-sm">
                                Geen apparaten in deze kamer
                            </p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}