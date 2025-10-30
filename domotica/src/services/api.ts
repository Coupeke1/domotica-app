import {api, API_ENDPOINTS} from '@/lib/api';
import type {
    AdminStats,
    Control,
    ControlValue,
    DashboardStats,
    Floor,
    GlobalScene,
    Log,
    RecentActivity,
    Room,
    SystemSettings,
    User,
    UserScene,
} from '@/types';

class ApiService {
    private currentUser: User | null = null;

    setCurrentUser(user: User | null) {
        this.currentUser = user;
    }

    private getCurrentUser(): User | null {
        return this.currentUser;
    }

    private async get<T>(endpoint: string): Promise<T> {
        const response = await api.get(endpoint);
        return response.data;
    }

    private async post<T>(endpoint: string, data: Partial<T>): Promise<T> {
        const response = await api.post(endpoint, data);
        return response.data;
    }

    private async put<T>(endpoint: string, data: Partial<T>): Promise<T> {
        const response = await api.put(endpoint, data);
        return response.data;
    }

    private async delete(endpoint: string): Promise<void> {
        await api.delete(endpoint);
    }

    private async logControlChange(
        action: string,
        controlId: number,
        oldValue: ControlValue,
        newValue: ControlValue
    ): Promise<void> {
        const user = this.getCurrentUser?.()?.username || 'System';

        await this.createLog({
            timestamp: new Date().toISOString(),
            action,
            user,
            controlId,
            oldValue: oldValue as ControlValue,
            newValue: newValue as ControlValue,
        });
    }

    async getUsers(): Promise<User[]> {
        return this.get<User[]>(API_ENDPOINTS.USERS);
    }

    async getFloors(): Promise<Floor[]> {
        return this.get<Floor[]>(API_ENDPOINTS.FLOORS);
    }

    async getFloorById(id: number): Promise<Floor> {
        return this.get<Floor>(API_ENDPOINTS.FLOOR_BY_ID(id));
    }

    async createFloor(floor: Omit<Floor, 'id'>): Promise<Floor> {
        return this.post<Floor>(API_ENDPOINTS.FLOORS, floor);
    }

    async updateFloor(id: number, floor: Partial<Floor>): Promise<Floor> {
        return this.put<Floor>(API_ENDPOINTS.FLOOR_BY_ID(id), floor);
    }

    async deleteFloor(id: number): Promise<void> {
        return this.delete(API_ENDPOINTS.FLOOR_BY_ID(id));
    }

    async getRooms(): Promise<Room[]> {
        return this.get<Room[]>(API_ENDPOINTS.ROOMS);
    }

    async getRoomsByFloor(floorId: number): Promise<Room[]> {
        return this.get<Room[]>(API_ENDPOINTS.ROOMS_BY_FLOOR(floorId));
    }

    async createRoom(room: Omit<Room, 'id'>): Promise<Room> {
        return this.post<Room>(API_ENDPOINTS.ROOMS, room);
    }

    async updateRoom(id: number, room: Partial<Room>): Promise<Room> {
        return this.put<Room>(API_ENDPOINTS.ROOM_BY_ID(id), room);
    }

    async deleteRoom(id: number): Promise<void> {
        return this.delete(API_ENDPOINTS.ROOM_BY_ID(id));
    }

    async getControls(): Promise<Control[]> {
        return this.get<Control[]>(API_ENDPOINTS.CONTROLS);
    }

    async getControlsByRoom(roomId: number): Promise<Control[]> {
        return this.get<Control[]>(API_ENDPOINTS.CONTROLS_BY_ROOM(roomId));
    }

    async createControl(control: Omit<Control, 'id'>): Promise<Control> {
        const newControl = await this.post<Control>(API_ENDPOINTS.CONTROLS, control);

        await this.logControlChange(
            `Control '${newControl.name}' created`,
            newControl.id,
            newControl.defaultValue,
            newControl.value
        );

        return newControl;
    }

    async updateControlValue(id: number, value: ControlValue): Promise<Control> {
        const existing = await this.get<Control>(API_ENDPOINTS.CONTROL_BY_ID(id));
        const mergedValue = {
            ...(existing?.value ?? {}),
            ...(value ?? {}),
        };
        const updatedControl: Partial<Control> = {
            ...existing,
            value: mergedValue,
        };

        const result = await this.put<Control>(API_ENDPOINTS.CONTROL_BY_ID(id), updatedControl);

        await this.logControlChange(
            `Control '${existing.name}' value updated`,
            id,
            existing.value,
            mergedValue
        );

        return result;
    }

    async updateControl(id: number, control: Omit<Partial<Control> & { id: number }, "id">): Promise<Control> {
        const existing = await this.get<Control>(API_ENDPOINTS.CONTROL_BY_ID(id));
        const result = await this.put<Control>(API_ENDPOINTS.CONTROL_BY_ID(id), control);


        await this.logControlChange(
            `Control '${existing.name}' properties updated`,
            id,
            existing.value,
            result.value
        );

        return result;
    }

    async deleteControl(id: number): Promise<void> {
        const existing = await this.get<Control>(API_ENDPOINTS.CONTROL_BY_ID(id));

        await this.delete(API_ENDPOINTS.CONTROL_BY_ID(id));

        await this.logControlChange(
            `Control '${existing.name}' deleted`,
            id,
            existing.value,
            existing.value
        );
    }

    async getGlobalScenes(): Promise<GlobalScene[]> {
        return this.get<GlobalScene[]>(API_ENDPOINTS.GLOBAL_SCENES);
    }

    async getUserScenes(): Promise<UserScene[]> {
        return this.get<UserScene[]>(API_ENDPOINTS.USER_SCENES);
    }

    async createUserScene(scene: Omit<UserScene, 'id'>): Promise<UserScene> {
        return this.post<UserScene>(API_ENDPOINTS.USER_SCENES, scene);
    }

    async getGlobalSceneById(id: number): Promise<GlobalScene> {
        return this.get<GlobalScene>(API_ENDPOINTS.SCENE_BY_ID(id, true));
    }

    async getUserSceneById(id: number): Promise<UserScene> {
        return this.get<UserScene>(API_ENDPOINTS.SCENE_BY_ID(id, false));
    }

    async createGlobalScene(scene: Omit<GlobalScene, 'id'>): Promise<GlobalScene> {
        return this.post<GlobalScene>(API_ENDPOINTS.GLOBAL_SCENES, scene);
    }

    async updateUserScene(id: number, scene: Partial<UserScene>): Promise<UserScene> {
        const existingScene = await this.getUserSceneById(id);
        const updatedScene = {...existingScene, ...scene};
        return this.put<UserScene>(API_ENDPOINTS.SCENE_BY_ID(id, false), updatedScene);
    }

    async updateGlobalScene(id: number, scene: Partial<GlobalScene>): Promise<GlobalScene> {
        const existingScene = await this.getGlobalSceneById(id);
        const updatedScene = {...existingScene, ...scene};
        return this.put<GlobalScene>(API_ENDPOINTS.SCENE_BY_ID(id, true), updatedScene);
    }

    async deleteUserScene(id: number): Promise<void> {
        return this.delete(API_ENDPOINTS.SCENE_BY_ID(id, false));
    }

    async deleteGlobalScene(id: number): Promise<void> {
        return this.delete(API_ENDPOINTS.SCENE_BY_ID(id, true));
    }

    async activateScene(sceneId: number, isGlobal: boolean, activatedBy?: string | null): Promise<void> {
        const scene = isGlobal
            ? await this.get<GlobalScene>(`${API_ENDPOINTS.GLOBAL_SCENES}/${sceneId}`)
            : await this.get<UserScene>(`${API_ENDPOINTS.USER_SCENES}/${sceneId}`);

        const [userScenes, globalScenes] = await Promise.all([
            this.getUserScenes(),
            this.getGlobalScenes()
        ]);

        const deactivationPromises = [
            ...userScenes
                .filter(s => s.active && s.id !== undefined)
                .map(s => this.updateUserScene(s.id!, {...s, active: false})),
            ...globalScenes
                .filter(s => s.active && s.id !== undefined)
                .map(s => this.updateGlobalScene(s.id!, {...s, active: false}))
        ];

        await Promise.all(deactivationPromises);

        const activatePayload = {
            ...scene,
            active: true,
            ...(activatedBy !== undefined ? {activatedBy} : {}),
        };

        if (isGlobal) {
            await this.updateGlobalScene(sceneId, activatePayload);
        } else {
            await this.updateUserScene(sceneId, activatePayload);
        }

        const updatePromises = (scene.controls ?? []).map(async ({controlId, value}) => {
            const existing = await this.get<Control>(API_ENDPOINTS.CONTROL_BY_ID(controlId));
            const mergedValue = {
                ...(existing?.value ?? {}),
                ...(value ?? {}),
            };
            const updatedControl: Partial<Control> = {
                ...existing,
                value: mergedValue,
            };

            const response = await api.put(API_ENDPOINTS.CONTROL_BY_ID(controlId), updatedControl);
            return response.data;
        });

        await Promise.all(updatePromises);

        const user = this.getCurrentUser?.()?.username || 'System';
        await this.createLog({
            timestamp: new Date().toISOString(),
            action: `Scene '${scene.name ?? scene.id}' activated (${scene.controls?.length ?? 0} controls updated)`,
            user: user,
            controlId: 0,
            oldValue: {} as ControlValue,
            newValue: {} as ControlValue,
        });
    }

    async deactivateScene(sceneId: number, isGlobal: boolean, activatedBy?: string | null): Promise<void> {
        const scene = isGlobal
            ? await this.get<GlobalScene>(`${API_ENDPOINTS.GLOBAL_SCENES}/${sceneId}`)
            : await this.get<UserScene>(`${API_ENDPOINTS.USER_SCENES}/${sceneId}`);

        const deactivatePayload = {
            ...scene,
            active: false,
            ...(activatedBy !== undefined ? {activatedBy} : {}),
        };

        if (isGlobal) {
            await this.updateGlobalScene(sceneId, deactivatePayload);
        } else {
            await this.updateUserScene(sceneId, deactivatePayload);
        }

        const user = this.getCurrentUser?.()?.username || 'System';
        await this.createLog({
            timestamp: new Date().toISOString(),
            action: `Scene '${scene.name ?? scene.id}' deactivated`,
            user: user,
            controlId: 0,
            oldValue: {} as ControlValue,
            newValue: {} as ControlValue,
        });
    }

    async getLogs(): Promise<Log[]> {
        return this.get<Log[]>(API_ENDPOINTS.LOGS);
    }

    async createLog(log: Omit<Log, 'id'>): Promise<Log> {
        return this.post<Log>(API_ENDPOINTS.LOGS, log);
    }

    async getSettings(): Promise<SystemSettings> {
        const settings = await this.get<SystemSettings[]>(API_ENDPOINTS.SETTINGS);
        return settings[0];
    }

    async updateSettings(settings: Partial<SystemSettings>): Promise<SystemSettings> {
        return this.put<SystemSettings>(API_ENDPOINTS.SETTINGS_BY_ID('1'), settings);
    }

    async getDashboardStats(): Promise<DashboardStats> {
        const controls = await this.getControls();

        const activeDevices = controls.filter(control => {
            if (control.type === 'light') {
                return (control.value as any).on_off;
            }
            if (control.type === 'audio') {
                return (control.value as any).volume > 0;
            }
            return true;
        }).length;

        const temperatureControls = controls.filter(c => c.type === 'heating');
        const averageTemperature = temperatureControls.length > 0
            ? temperatureControls.reduce((sum, control) =>
            sum + (control.value as any).temperature, 0) / temperatureControls.length
            : 20;

        const lightsOn = controls.filter(control =>
            control.type === 'light' && (control.value as any).on_off
        ).length;

        const doorsOpen = controls.filter(control =>
            control.type === 'doorlock' && !(control.value as any).locked
        ).length;

        return {
            activeDevices: {current: activeDevices, total: controls.length},
            averageTemperature: Math.round(averageTemperature),
            lightsOn,
            doorsOpen,
        };
    }

    async getAdminStats(): Promise<AdminStats> {
        const [users, floors, rooms, controls] = await Promise.all([
            this.getUsers(),
            this.getFloors(),
            this.getRooms(),
            this.getControls(),
        ]);

        return {
            totalUsers: users.length,
            floors: floors.length,
            rooms: rooms.length,
            devices: controls.length,
        };
    }

    async getRecentActivity(): Promise<RecentActivity[]> {
        const logs = await this.getLogs();
        return logs
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 4)
            .map(log => ({
                time: new Date(log.timestamp).toLocaleTimeString('nl-NL', {
                    hour: '2-digit',
                    minute: '2-digit'
                }),
                action: log.action,
                user: log.user,
            }));
    }
}

export const apiService = new ApiService();
export default apiService;