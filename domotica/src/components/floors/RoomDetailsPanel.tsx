import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {ControlCard} from './ControlCard';

interface RoomDetailsPanelProps {
    selectedRoom: number | null;
    rooms: any[];
    controlsByRoom: Record<number, any[]>;
    getControlStatus: (control: any) => boolean;
    onToggleControl: (control: any) => void;
    onSliderChange: (control: any, value: number) => void;
    onToggleAllLights: () => void;
    onSetAllHeatings: () => void;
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

    return (
        <Card>
            <CardHeader>
                <CardTitle>{room?.name}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="flex gap-2">
                        <Button onClick={onToggleAllLights}>
                            Alle lampen aan/uit
                        </Button>
                        <Button onClick={onSetAllHeatings}>
                            Verwarming naar 20°C
                        </Button>
                    </div>

                    {roomControls.map(control => (
                        <ControlCard
                            key={control.id}
                            control={control}
                            getControlStatus={getControlStatus}
                            onToggle={onToggleControl}
                            onSliderChange={onSliderChange}
                        />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}