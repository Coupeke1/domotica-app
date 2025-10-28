import {Card, CardContent} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Star, StarOff} from 'lucide-react';
import {useFloors} from '@/hooks/floors/useFloor.ts';
import {useRooms} from '@/hooks/rooms/useRoom.ts';
import {useControls, useUpdateControl} from '@/hooks/controls/useControls.ts';
import {FloorSection} from '@/components/controls/FloorSection.tsx';
import type {useFavorites} from '@/hooks/controls/useFavorites.ts';
import {controlUtils, createControlHandlers} from '@/helpers/controlUtils.ts';

interface FavoritesViewProps {
    favorites: ReturnType<typeof useFavorites>;
}

export const FavoritesView = ({favorites}: FavoritesViewProps) => {
    const {data: floors = []} = useFloors();
    const {data: rooms = []} = useRooms();
    const {data: controls = [], isLoading: isLoadingControls} = useControls();
    const updateControl = useUpdateControl();

    const favoriteControls = controls.filter(control => favorites.isFavorite(control.id));
    const deviceData = controlUtils(floors, rooms, favoriteControls, {
        isFavorite: (id: string | number) => favorites.isFavorite(Number(id)),
    });

    const {handleToggle, handleSliderChange} = createControlHandlers(updateControl);


    if (isLoadingControls) {
        return (
            <div className="p-6">
                <p className="text-muted-foreground">Loading controls...</p>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">Favoriete Apparaten</h2>
                    <p className="text-muted-foreground">
                        {favoriteControls.length} favoriete apparaat{favoriteControls.length !== 1 ? 'en' : ''}
                    </p>
                </div>

                {favoriteControls.length > 0 && (
                    <Button
                        variant="outline"
                        onClick={() => favoriteControls.forEach(control => favorites.removeFavorite(control.id))}
                        className="flex items-center gap-2"
                    >
                        <StarOff className="w-4 h-4"/>
                        Alle favorieten verwijderen
                    </Button>
                )}
            </div>

            {favoriteControls.length === 0 ? (
                <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-zinc-700">
                    <CardContent className="p-8 text-center">
                        <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4"/>
                        <p className="text-muted-foreground mb-2">Nog geen favoriete apparaten</p>
                        <p className="text-sm text-muted-foreground">
                            Voeg apparaten toe aan je favorieten door op het sterretje te klikken in de lijst- of
                            plattegrondweergave
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {deviceData.map((floor, floorIndex) => (
                        <FloorSection
                            key={floorIndex}
                            floor={floor}
                            expandedRooms={floor.rooms.map(room => room.id)}
                            onRoomToggle={() => {
                            }}
                            onDeviceToggle={handleToggle}
                            onDeviceSliderChange={handleSliderChange}
                            favorites={favorites}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
