import {Badge} from '@/components/ui/badge';
import {Switch} from '@/components/ui/switch';
import {Volume2} from 'lucide-react';
import {DebouncedSlider} from '../DebouncedSlider.tsx';
import type {Control} from '@/types';
import { getDeviceIcon as getBaseIcon } from "@/components/controls/controlUtils.tsx";

interface DeviceItemProps {
    device: {
        id: string;
        type: string;
        name: string;
        status: boolean;
        brightness?: number;
        value?: number;
        volume?: number;
        rawControl?: Control;
    };
    onToggle: (control: Control) => void;
    onSliderChange: (control: Control, value: number) => void;
}

export const DeviceItem = ({device, onToggle, onSliderChange}: DeviceItemProps) => {
    const Icon = getDeviceIcon(device.type);
    const control = device.rawControl;

    if (!control) return null;

    return (
        <div className="p-3 border rounded-lg bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-zinc-700">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    <Icon className={`${getStatusColor(device.type, device.status)} w-4 h-4`}/>
                    <div>
                        <p className="font-medium text-sm text-foreground">{device.name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant={device.status ? "default" : "secondary"} className="text-xs">
                        {device.status ? 'Aan' : 'Uit'}
                    </Badge>
                    <Switch
                        checked={device.status}
                        onCheckedChange={() => onToggle(control)}
                    />
                </div>
            </div>

            {/* Sliders */}
            <div className="space-y-2">
                {device.type === 'light' && device.brightness !== undefined && (
                    <DebouncedSlider
                        value={device.brightness}
                        onValueChange={(value) => onSliderChange(control, value)}
                        max={100}
                        step={1}
                        label={`Helderheid: ${device.brightness}%`}
                    />
                )}

                {device.type === 'heating' && device.value !== undefined && (
                    <DebouncedSlider
                        value={device.value}
                        onValueChange={(value) => onSliderChange(control, value)}
                        min={10}
                        max={30}
                        step={0.5}
                        label={`Temperatuur: ${device.value}°C`}
                    />
                )}

                {device.type === 'audio' && device.volume !== undefined && (
                    <DebouncedSlider
                        value={device.volume}
                        onValueChange={(value) => onSliderChange(control, value)}
                        max={100}
                        step={1}
                        label={
                            <span className="flex items-center gap-1">
                                <Volume2 className="w-3 h-3"/>
                                Volume: {device.volume}%
                            </span>
                        }
                    />
                )}
            </div>
        </div>
    );
};

const getDeviceIcon = (type: string) => {
    const normalizedType = type === 'temperature' ? 'heating'
        : type === 'music' ? 'audio'
            : type === 'lock' ? 'doorlock'
                : type;
    return getBaseIcon(normalizedType);
};

const getStatusColor = (type: string, status: boolean) => {
    if (!status) return 'text-gray-400 dark:text-gray-500';
    switch (type) {
        case 'light': return 'text-yellow-500';
        case 'temperature': return 'text-blue-500';
        case 'music': return 'text-green-500';
        case 'lock': return status ? 'text-red-500' : 'text-green-500';
        default: return 'text-gray-500';
    }
};