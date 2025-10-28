import type {AudioControl, Control, ControlValue, DoorLockControl, LightControl, TemperatureControl} from '@/types';

interface Room {
    id: string | number;
    name: string;
    floor: string | number;
}

interface Floor {
    id: string | number;
    name: string;
}

interface MappedDevice {
    id: string;
    type: Control['type'];
    name: string;
    status: boolean;
    brightness?: number;
    value?: number;
    volume?: number;
    rawControl: Control;
    isFavorite?: boolean;
}

interface MappedRoom {
    id: string;
    name: string;
    devices: MappedDevice[];
}

interface MappedFloor {
    floor: string;
    rooms: MappedRoom[];
}

export function controlUtils(
    floors: Floor[],
    rooms: Room[],
    controls: Control[],
    favorites?: { isFavorite: (id: string | number) => boolean }
): MappedFloor[] {
    return floors
        .map((floor) => {
            const floorRooms = rooms.filter((room) => room.floor === floor.id);

            return {
                floor: floor.name,
                rooms: floorRooms
                    .map((room) => {
                        const roomControls = controls.filter(
                            (control) => control.room === room.id
                        );

                        const devices = roomControls.map((control) => {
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
                                isFavorite: favorites ? favorites.isFavorite(control.id) : false
                            };
                        });

                        return {id: String(room.id), name: room.name, devices};
                    })
                    .filter((room) => room.devices.length > 0)
            };
        })
        .filter((floor) => floor.rooms.length > 0);
}

export function getToggledControlValue(control: Control): ControlValue | null {
    switch (control.type) {
        case "light": {
            const lightCur = (control.value ?? {}) as LightControl;
            return {...lightCur, on_off: !lightCur.on_off};
        }
        case "doorlock": {
            const lockCur = (control.value ?? {}) as DoorLockControl;
            return {locked: !lockCur.locked};
        }
        case "audio": {
            const audioCur = (control.value ?? {}) as AudioControl;
            return {...audioCur, volume: audioCur.volume > 0 ? 0 : 50};
        }
        case "heating": {
            const heatCur = (control.value ?? {}) as TemperatureControl;
            return {temperature: heatCur.temperature > 16 ? 16 : 20};
        }
        default:
            return null;
    }
}

export function getSliderUpdatedControlValue(
    control: Control,
    newValue: number
): ControlValue | null {
    switch (control.type) {
        case "light": {
            const lightCur = (control.value ?? {}) as LightControl;
            return {...lightCur, brightness: Math.round(newValue)};
        }
        case "heating": {
            return {temperature: Number(newValue)};
        }
        case "audio": {
            const audioCur = (control.value ?? {}) as AudioControl;
            return {...audioCur, volume: Math.round(newValue)};
        }
        default:
            return null;
    }
}

export function createControlHandlers(updateControl: any) {
    const handleToggle = (control: Control) => {
        const updatedValue = getToggledControlValue(control);
        if (updatedValue) updateControl.mutate({...control, value: updatedValue});
    };

    const handleSliderChange = (control: Control, newValue: number) => {
        const updatedValue = getSliderUpdatedControlValue(control, newValue);
        if (updatedValue) updateControl.mutate({...control, value: updatedValue});
    };

    return {handleToggle, handleSliderChange};
}