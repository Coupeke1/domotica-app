import {Switch} from '@/components/ui/switch';
import {DebouncedSlider} from '@/components/DebouncedSlider';
import {getDeviceIcon} from '@/components/controls/controlUtils';
import {Button} from '@/components/ui/button';
import {Star} from 'lucide-react';

interface ControlCardProps {
    control: any;
    getControlStatus: (control: any) => boolean;
    onToggle: (control: any) => void;
    onSliderChange: (control: any, value: number) => void;
    favorites?: any;
    isFavorite?: boolean;
}

export function ControlCard({
                                control,
                                getControlStatus,
                                onToggle,
                                onSliderChange,
                                favorites,
                                isFavorite
                            }: ControlCardProps) {
    const Icon = getDeviceIcon(control.type);
    const value = control.value as any;

    const handleFavoriteToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        favorites?.toggleFavorite(control.id);
    };

    return (
        <div key={control.id} className={`p-3 border rounded-lg bg-card relative ${
            isFavorite ? 'border-yellow-400 bg-yellow-50/5 dark:bg-yellow-900/5' : ''
        }`}>
            {/* Favorieten knop */}
            <Button
                variant="ghost"
                size="icon"
                onClick={handleFavoriteToggle}
                className={`absolute -top-2 -right-2 h-6 w-6 ${
                    isFavorite ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                }`}
            >
                <Star
                    className={`w-3 h-3 ${
                        isFavorite
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-muted-foreground'
                    }`}
                />
            </Button>

            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-muted-foreground"/>
                    <span className="text-sm font-medium">{control.name}</span>
                    {isFavorite && (
                        <span
                            className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 px-2 py-0.5 rounded-full">
                            Favoriet
                        </span>
                    )}
                </div>
                <Switch
                    checked={getControlStatus(control)}
                    onCheckedChange={() => onToggle(control)}
                />
            </div>

            {control.type === 'light' && (
                <DebouncedSlider
                    value={value.brightness}
                    onValueChange={(newValue) => onSliderChange(control, newValue)}
                    max={100}
                    step={1}
                    label={`Helderheid: ${value.brightness}%`}
                />
            )}

            {control.type === 'heating' && (
                <DebouncedSlider
                    value={value.temperature}
                    onValueChange={(newValue) => onSliderChange(control, newValue)}
                    min={10}
                    max={30}
                    step={0.5}
                    label={`Temperatuur: ${value.temperature}°C`}
                />
            )}

            {control.type === 'audio' && (
                <DebouncedSlider
                    value={value.volume}
                    onValueChange={(newValue) => onSliderChange(control, newValue)}
                    min={0}
                    max={20}
                    step={1}
                    label={`Volume: ${value.volume}`}
                />
            )}
        </div>
    );
}