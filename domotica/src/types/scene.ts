import type { ControlValue } from './control';


export interface SceneControl {
  controlId: number;
  waarde: ControlValue;
}

export interface Scene {
  id: number;
  naam: string;
  controls: SceneControl[];
  image?: string | null;
  omschrijving?: string;
  owner: string;
}

export interface UserScene extends Scene {
  userId: number;
}

export interface GlobalScene extends Scene {}

export interface TimeSlot {
  id: number;
  sceneId: number;
  startTime: string;
  endTime: string;
  omschrijving?: string;
}
