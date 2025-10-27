import type {ControlValue} from "@/types";

export interface SceneControlForm {
    controlId: number;
    value: ControlValue;
}

export interface SceneFormValues {
    name: string;
    description?: string | null;
    image?: string | null;
    isGlobal?: boolean;
    controls: SceneControlForm[];
    startHour?: string | null;
    endHour?: string | null;
}

export const timePattern = /^\d{2}:\d{2}$/;