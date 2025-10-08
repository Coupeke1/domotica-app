import axios from 'axios';


const API_BASE_URL = 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});


api.interceptors.request.use(
  (config) => {

    const token = localStorage.getItem('auth-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {

      localStorage.removeItem('auth-token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);


export const API_ENDPOINTS = {

  USERS: '/users',
  USER_BY_ID: (id: number) => `/users/${id}`,
  
  FLOORS: '/floors',
  FLOOR_BY_ID: (id: number) => `/floors/${id}`,
  
  // Rooms
  ROOMS: '/rooms',
  ROOM_BY_ID: (id: number) => `/rooms/${id}`,
  ROOMS_BY_FLOOR: (floorId: number) => `/rooms?verdieping=${floorId}`,
  

  CONTROLS: '/controls',
  CONTROL_BY_ID: (id: number) => `/controls/${id}`,
  CONTROLS_BY_ROOM: (roomId: number) => `/controls?kamer=${roomId}`,
  

  PLAYLISTS: '/playlists',
  

  GLOBAL_SCENES: '/globalScenes',
  USER_SCENES: '/userScenes',
  USER_SCENES_BY_USER: (userId: number) => `/userScenes?userId=${userId}`,
  SCENE_BY_ID: (id: number, isGlobal: boolean) => 
    isGlobal ? `/globalScenes/${id}` : `/userScenes/${id}`,
  

  TIME_SLOTS: '/timeSlots',
  TIME_SLOT_BY_ID: (id: number) => `/timeSlots/${id}`,
  

  LOGS: '/logs',
  

  SETTINGS: '/settings',
  SETTINGS_BY_ID: (id: string) => `/settings/${id}`,
} as const;

export default api;
