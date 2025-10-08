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

export interface SystemSettings {
  id: string;
  buildingName: string;
  timezone: string;
  language: string;
  darkMode: boolean;
  notifications: {
    email: boolean;
    push: boolean;
    deviceOffline: boolean;
    lowBattery: boolean;
  };
  security: {
    sessionTimeout: number;
    requireTwoFactor: boolean;
    autoLockDoors: boolean;
  };
  network: {
    wifiSSID: string;
    mqttBroker: string;
    apiRateLimit: number;
  };
  system: {
    autoBackup: boolean;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
    maxLogDays: number;
  };
}
