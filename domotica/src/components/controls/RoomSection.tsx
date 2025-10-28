import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Slider} from '@/components/ui/slider';
import {Switch} from '@/components/ui/switch';
import {ChevronDown, ChevronRight, Lightbulb, Lock, Star, Thermometer, Volume2} from 'lucide-react';
import type {Control} from '@/types';

interface RoomSectionProps {
    room: {
        id: string;
        name: string;
        devices: any[];
    };
    isExpanded: boolean;
    onToggle: (roomId: string) => void;
    onDeviceToggle: (control: Control) => void;
    onDeviceSliderChange: (control: Control, value: number) => void;
    favorites?: any;
}

const getDeviceIcon = (type: string) => {
    switch (type) {
        case 'light':
            return <Lightbulb className="w-4 h-4"/>;
        case 'heating':
            return <Thermometer className="w-4 h-4"/>;
        case 'audio':
            return <Volume2 className="w-4 h-4"/>;
        case 'doorlock':
            return <Lock className="w-4 h-4"/>;
        default:
            return <Lightbulb className="w-4 h-4"/>;
    }
};

export const RoomSection = ({
                                room,
                                isExpanded,
                                onToggle,
                                onDeviceToggle,
                                onDeviceSliderChange,
                                favorites
                            }: RoomSectionProps) => {
    const handleFavoriteToggle = (deviceId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (favorites) {
            favorites.toggleFavorite(deviceId);
        }
    };

    return (
        <Card className="bg-slate-50 dark:bg-slate-800 border-gray-200 dark:border-zinc-600">
            <CardHeader
                className="pb-3 cursor-pointer"
                onClick={() => onToggle(room.id)}
            >
                <CardTitle className="flex items-center gap-2 text-foreground text-base">
                    {isExpanded ? (
                        <ChevronDown className="w-4 h-4"/>
                    ) : (
                        <ChevronRight className="w-4 h-4"/>
                    )}
                    {room.name}
                    <Badge variant="secondary" className="ml-auto">
                        {room.devices.length} apparaten
                    </Badge>
                </CardTitle>
            </CardHeader>

            {isExpanded && (
                <CardContent className="pt-0">
                    <div className="space-y-3">
                        {room.devices.map((device) => (
                            <div
                                key={device.id}
                                className="flex items-center justify-between p-3 bg-white dark:bg-slate-700 rounded-lg border"
                            >
                                <div className="flex items-center gap-3 flex-1">
                                    {/* Alleen favorieten knop tonen als favorites beschikbaar is */}
                                    {favorites && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={(e) => handleFavoriteToggle(device.id, e)}
                                            className="h-8 w-8"
                                        >
                                            {device.isFavorite ? (
                                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400"/>
                                            ) : (
                                                <Star className="w-4 h-4 text-muted-foreground"/>
                                            )}
                                        </Button>
                                    )}

                                    {getDeviceIcon(device.type)}

                                    <div className="flex-1">
                                        <p className="font-medium text-sm">{device.name}</p>
                                        <p className="text-xs text-muted-foreground capitalize">{device.type}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    {/* Device-specific controls */}
                                    {device.type === 'light' && device.brightness !== undefined && (
                                        <div className="flex items-center gap-2 w-32">
                                            <Slider
                                                value={[device.brightness]}
                                                onValueChange={(value) => onDeviceSliderChange(device.rawControl, value[0])}
                                                max={100}
                                                step={1}
                                                className="flex-1"
                                            />
                                            <span className="text-xs w-8 text-right">{device.brightness}%</span>
                                        </div>
                                    )}

                                    {device.type === 'heating' && device.value !== undefined && (
                                        <div className="flex items-center gap-2 w-32">
                                            <Slider
                                                value={[device.value]}
                                                onValueChange={(value) => onDeviceSliderChange(device.rawControl, value[0])}
                                                min={10}
                                                max={30}
                                                step={0.5}
                                                className="flex-1"
                                            />
                                            <span className="text-xs w-8 text-right">{device.value}°</span>
                                        </div>
                                    )}

                                    {device.type === 'audio' && device.volume !== undefined && (
                                        <div className="flex items-center gap-2 w-32">
                                            <Slider
                                                value={[device.volume]}
                                                onValueChange={(value) => onDeviceSliderChange(device.rawControl, value[0])}
                                                max={100}
                                                step={1}
                                                className="flex-1"
                                            />
                                            <span className="text-xs w-8 text-right">{device.volume}%</span>
                                        </div>
                                    )}

                                    <Switch
                                        checked={device.status}
                                        onCheckedChange={() => onDeviceToggle(device.rawControl)}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            )}
        </Card>
    );
};