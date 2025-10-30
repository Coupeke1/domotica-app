export interface LightControl {
    on_off: boolean;
    brightness: number;
}

export interface TemperatureControl {
    temperature: number;
}

export interface AudioControl {
    volume: number;
    playlist: string;
}

export interface DoorLockControl {
    locked: boolean;
}

export type ControlValue = LightControl | TemperatureControl | AudioControl | DoorLockControl;

export interface Control {
    id: number;
    name: string;
    type: 'light' | 'heating' | 'audio' | 'doorlock';
    upcCode: string;
    defaultValue: ControlValue;
    value: ControlValue;
    room: number;
    x: number;
    y: number;
    description?: string;
}

export interface ControlFormValues {
    name: string;
    type: "light" | "heating" | "audio" | "doorlock";
    upcCode: string;
    room: number;
    x: number;
    y: number;
    description?: string;
    defaultValue: boolean | number;
    value: boolean | number;
}
