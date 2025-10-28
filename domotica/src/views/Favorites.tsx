import {Card, CardContent} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Star, StarOff} from 'lucide-react';
import {useFloors} from '@/hooks/floors/useFloor.ts';
import {useRooms} from '@/hooks/rooms/useRoom.ts';
import {useControls, useUpdateControl} from '@/hooks/controls/useControls.ts';
import type {AudioControl, Control, ControlValue, DoorLockControl, LightControl, TemperatureControl} from '@/types';
import {FloorSection} from "@/components/controls/FloorSection.tsx";
import type {useFavorites} from "@/hooks/controls/useFavorites.ts";

interface FavoritesViewProps {
    favorites: ReturnType<typeof useFavorites>;
}

export const FavoritesView = ({favorites}: FavoritesViewProps) => {
    const {data: floors = []} = useFloors();
    const {data: rooms = []} = useRooms();
    const {data: controls = [], isLoading: isLoadingControls} = useControls();
    const updateControl = useUpdateControl();

    const favoriteControls = controls.filter(control => favorites.isFavorite(control.id));

    const deviceData = floors.map(floor => {
        const floorRooms = rooms.filter(room => room.floor === floor.id);

        return {
            floor: floor.name,
            rooms: floorRooms.map(room => {
                const roomControls = favoriteControls.filter(control =>
                    control.room === room.id && favorites.isFavorite(control.id)
                );

                return {
                    id: String(room.id),
                    name: room.name,
                    devices: roomControls.map(control => {
                        const baseName = control.name ?? `${control.type} ${control.id}`;

                        let status = false;
                        let brightness, value, volume;

                        switch (control.type) {
                            case 'light':
                                status = Boolean((control.value as LightControl)?.on_off);
                                brightness = (control.value as LightControl)?.brightness;
                                break;
                            case 'heating':
                                status = ((control.value as TemperatureControl)?.temperature ?? 0) > 0;
                                value = (control.value as TemperatureControl)?.temperature;
                                break;
                            case 'audio':
                                status = ((control.value as AudioControl)?.volume ?? 0) > 0;
                                volume = (control.value as AudioControl)?.volume;
                                break;
                            case 'doorlock':
                                status = !Boolean((control.value as DoorLockControl)?.locked);
                                break;
                        }

                        return {
                            id: String(control.id),
                            type: control.type,
                            name: baseName,
                            status,
                            brightness,
                            value,
                            volume,
                            rawControl: control,
                            isFavorite: true
                        };
                    })
                };
            }).filter(room => room.devices.length > 0)
        };
    }).filter(floor => floor.rooms.length > 0);

    const handleToggle = (control: Control) => {
        let updatedValue: ControlValue;

        switch (control.type) {
            case 'light':
                const lightCur = (control.value ?? {}) as LightControl;
                updatedValue = {...lightCur, on_off: !lightCur.on_off};
                break;
            case 'doorlock':
                const lockCur = (control.value ?? {}) as DoorLockControl;
                updatedValue = {locked: !lockCur.locked};
                break;
            case 'audio':
                const audioCur = (control.value ?? {}) as AudioControl;
                updatedValue = {...audioCur, volume: audioCur.volume > 0 ? 0 : 50};
                break;
            case 'heating':
                const heatCur = (control.value ?? {}) as TemperatureControl;
                updatedValue = {temperature: heatCur.temperature > 16 ? 16 : 20};
                break;
            default:
                return;
        }

        updateControl.mutate({...control, value: updatedValue});
    };

    const handleSliderChange = (control: Control, newValue: number) => {
        let updatedValue: ControlValue;

        switch (control.type) {
            case 'light':
                const lightCur = (control.value ?? {}) as LightControl;
                updatedValue = {...lightCur, brightness: Math.round(newValue)};
                break;
            case 'heating':
                updatedValue = {temperature: Number(newValue)};
                break;
            case 'audio':
                const audioCur = (control.value ?? {}) as AudioControl;
                updatedValue = {...audioCur, volume: Math.round(newValue)};
                break;
            default:
                return;
        }

        updateControl.mutate({...control, value: updatedValue});
    };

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
                        onClick={() => {
                            favoriteControls.forEach(control => favorites.removeFavorite(control.id));
                        }}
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