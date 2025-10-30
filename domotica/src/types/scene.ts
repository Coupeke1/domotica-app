import type {Control, ControlValue, Room} from "@/types";

export interface SceneControl {
    controlId: number;
    value: ControlValue;
}

export interface BaseScene {
    id?: number;
    name: string;
    controls: SceneControl[];
    image?: string | null;
    description?: string | null;
    owner?: string | null;

    startHour?: string | null;
    endHour?: string | null;

    rooms?: Array<Room | number | string>;

    devices?: number | Control[];

    isGlobal?: boolean;
    active?: boolean;
    activatedBy?: string | null;
}

export type GlobalScene = BaseScene;

export interface UserScene extends BaseScene {
    userId: number;
}
