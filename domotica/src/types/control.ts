export interface LightControl {
  on_off: boolean;
  brightness: number;
}

export interface TemperatureControl {
  temperatuur: number;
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
  naam: string;
  type: 'licht' | 'verwarming' | 'audio' | 'deurslot';
  upcCode: string;
  defaultWaarde: ControlValue;
  waarde: ControlValue;
  kamer: number;
  x: number;
  y: number;
  omschrijving?: string;
}

export interface Playlist {
  id: number;
  naam: string;
}
