import type {ControlFormValues} from "@/components/controls/ControlFormDialog.tsx";

export const clampIntPercent = (n: number) => {
    const v = Math.round(Number(n));
    return Math.max(0, Math.min(100, v));
};

export const snapDoorToWall = (xPercent: number, yPercent: number) => {
    const leftDist = xPercent;
    const rightDist = 100 - xPercent;
    const topDist = yPercent;
    const bottomDist = 100 - yPercent;

    const min = Math.min(leftDist, rightDist, topDist, bottomDist);
    if (min === leftDist) {
        return {wall: 'left' as const, x: 0, y: clampIntPercent(yPercent), transform: 'translate(-110%, -50%)'};
    } else if (min === rightDist) {
        return {wall: 'right' as const, x: 100, y: clampIntPercent(yPercent), transform: 'translate(10%, -50%)'};
    } else if (min === topDist) {
        return {wall: 'top' as const, x: clampIntPercent(xPercent), y: 0, transform: 'translate(-50%, -110%)'};
    } else {
        return {wall: 'bottom' as const, x: clampIntPercent(xPercent), y: 100, transform: 'translate(-50%, 10%)'};
    }
};

export const computeDoorlockOffset = (
    target: Control,
    doorLocks: Control[],
    proximityThreshold = 4
): { x: number; y: number; transform: string } => {
    const base = snapDoorToWall(target.x, target.y);

    const sameWall = doorLocks
        .map(d => ({d, snapped: snapDoorToWall(d.x, d.y)}))
        .filter(item => item.snapped.wall === base.wall);

    const coord = (item: { d: Control; snapped: ReturnType<typeof snapDoorToWall> }) =>
        (base.wall === 'left' || base.wall === 'right') ? item.snapped.y : item.snapped.x;

    sameWall.sort((a, b) => coord(a) - coord(b));

    const baseCoord = (base.wall === 'left' || base.wall === 'right') ? base.y : base.x;

    const nearby = sameWall.filter(item => Math.abs(coord(item) - baseCoord) <= proximityThreshold);

    if (nearby.length <= 1) {
        return {x: base.x, y: base.y, transform: base.transform};
    }

    const index = nearby.findIndex(item => item.d.id === target.id);
    const idx = index >= 0 ? index : nearby.findIndex(item => Math.abs(coord(item) - baseCoord) <= 0.1);
    const spacing = 6;
    const step = Math.ceil((idx + 1) / 2) * spacing;
    const sign = (idx % 2 === 0) ? 1 : -1;

    let newX = base.x;
    let newY = base.y;

    if (base.wall === 'left' || base.wall === 'right') {
        newY = clampIntPercent(base.y + sign * step);
    } else {
        newX = clampIntPercent(base.x + sign * step);
    }

    return {x: newX, y: newY, transform: base.transform};
};

export const getDefaultValuesForType = (type: ControlFormValues["type"]) => {
    switch (type) {
        case "light":
            return {defaultValue: 0, value: 0};
        case "heating":
            return {defaultValue: 16, value: 16};
        case "audio":
            return {defaultValue: 0, value: 0};
        case "doorlock":
            return {defaultValue: false, value: false};
    }
};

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
            defaultValue = {temperature: Math.max(10, Math.min(30, Number(data.defaultValue ?? 16)))} as TemperatureControl;
            value = {temperature: Math.max(10, Math.min(30, Number(data.value ?? 16)))} as TemperatureControl;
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

export const ensureUniquePerRoom = (controls: Control[], type: Control["type"], roomId: number) =>
    (type === "heating" || type === "audio") && controls.some((c) => c.room === roomId && c.type === type);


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
        const newVal = {temperature: Math.max(10, Math.min(30, temp))};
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

