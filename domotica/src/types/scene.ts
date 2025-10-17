import {type ControlValue} from '@/types';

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
}

export type GlobalScene = BaseScene; // owner zal bvb "System" of username zijn
export interface UserScene extends BaseScene {
    userId: number;
}