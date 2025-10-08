
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}


export interface DashboardStats {
  activeDevices: { current: number; total: number };
  averageTemperature: number;
  lightsOn: number;
  doorsOpen: number;
}

export interface AdminStats {
  totalUsers: number;
  floors: number;
  rooms: number;
  devices: number;
}

export interface RecentActivity {
  time: string;
  action: string;
  user: string;
}

export interface ActiveScene {
  id: number;
  name: string;
  icon: string;
  active: boolean;
}
