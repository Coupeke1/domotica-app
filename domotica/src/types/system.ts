import type { ControlValue } from './control';

export interface Log {
  id: number;
  timestamp: string;
  action: string;
  user: string;
  controlId: number;
  oldValue: ControlValue;
  newValue: ControlValue;
}
