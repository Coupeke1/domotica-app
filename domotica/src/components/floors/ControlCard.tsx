import {Switch} from '@/components/ui/switch';
import {DebouncedSlider} from '@/components/DebouncedSlider';
import {getDeviceIcon} from '@/components/controls/controlUtils';

interface ControlCardProps {
    control: any;
    getControlStatus: (control: any) => boolean;
    onToggle: (control: any) => void;
    onSliderChange: (control: any, value: number) => void;
}

export function ControlCard({control, getControlStatus, onToggle, onSliderChange}: ControlCardProps) {
    const Icon = getDeviceIcon(control.type);
    const value = control.value as any;

    return (
        <div key={control.id} className="p-3 border rounded-lg bg-card">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-muted-foreground"/>
                    <span className="text-sm font-medium">{control.name}</span>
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