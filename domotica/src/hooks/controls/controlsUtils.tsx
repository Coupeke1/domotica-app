import type {AudioControl, Control, ControlValue, DoorLockControl, LightControl, TemperatureControl} from '@/types';
import {Lightbulb, Lock, Music, Settings, Thermometer} from "lucide-react";
import {type LucideIcon} from "lucide-react";

export const isOnWall = (xPercent: number, yPercent: number, threshold = 6) => {
    return xPercent <= threshold || xPercent >= 100 - threshold || yPercent <= threshold || yPercent >= 100 - threshold;
};

export function mapFormValuesToControlValue(data: any): { defaultValue: ControlValue; value: ControlValue } {
    let defaultValue: ControlValue;
    let value: ControlValue;

    switch (data.type) {
        case 'light':
            defaultValue = {
                on_off: typeof data.defaultValue === 'boolean' ? data.defaultValue : false,
                brightness: typeof data.defaultValue === 'number' ? Math.max(0, Math.min(100, Number(data.defaultValue))) : 100,
            } as LightControl;
            value = {
                on_off: typeof data.value === 'boolean' ? data.value : false,
                brightness: typeof data.value === 'number' ? Math.max(0, Math.min(100, Number(data.value))) : 100,
            } as LightControl;
            break;
        case 'heating':
            defaultValue = {temperatuur: Math.max(10, Math.min(30, Number(data.defaultValue ?? 16)))} as TemperatureControl;
            value = {temperatuur: Math.max(10, Math.min(30, Number(data.value ?? 16)))} as TemperatureControl;
            break;
        case 'audio':
            defaultValue = {
                volume: Math.max(0, Math.min(20, Number(data.defaultValue ?? 0))),
                playlist: data.playlist ?? 'classic'
            } as AudioControl;
            value = {
                volume: Math.max(0, Math.min(20, Number(data.value ?? 0))),
                playlist: data.playlist ?? 'classic'
            } as AudioControl;
            break;
        case 'doorlock':
            defaultValue = {locked: Boolean(data.defaultValue ?? true)} as DoorLockControl;
            value = {locked: Boolean(data.value ?? true)} as DoorLockControl;
            break;
        default:
            defaultValue = {} as ControlValue;
            value = {} as ControlValue;
    }

    return {defaultValue, value};
}

export const ensureUniquePerRoom = (controls: Control[], type: Control['type'], roomId: number) => {
    if (type === 'heating' || type === 'audio') {
        return controls.some(c => c.room === roomId && c.type === type);
    }
    return false;
};

export const toggleAllLightsInRoom = (controls: Control[], roomId: number, updateControl: any) => {
    const lights = controls.filter(c => c.room === roomId && c.type === 'light');
    lights.forEach(l => {
        const cur = l.value as LightControl;
        const newValue = {...cur, on_off: !cur.on_off};
        updateControl.mutate({
            id: l.id,
            name: l.name,
            type: l.type,
            upcCode: l.upcCode,
            defaultValue: l.defaultValue,
            value: newValue,
            room: l.room,
            x: l.x,
            y: l.y,
            description: l.description,
        });
    });
};

export const setAllHeatings = (controls: Control[], temp: number, updateControl: any) => {
    const heats = controls.filter(c => c.type === 'heating');
    heats.forEach(h => {
        const newVal = {temperatuur: Math.max(10, Math.min(30, temp))};
        updateControl.mutate({
            id: h.id,
            name: h.name,
            type: h.type,
            upcCode: h.upcCode,
            defaultValue: h.defaultValue,
            value: newVal,
            room: h.room,
            x: h.x,
            y: h.y,
            description: h.description,
        });
    });
};

export const getDeviceIcon = (type: string): LucideIcon => {
    switch (type) {
        case 'light':
            return Lightbulb;
        case 'heating':
            return Thermometer;
        case 'audio':
            return Music;
        case 'doorlock':
            return Lock;
        default:
            return Settings;
    }
};
