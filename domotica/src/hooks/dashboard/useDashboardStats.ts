import { useQuery } from "@tanstack/react-query";
import apiService from "@/services/api.ts";
import { QUERY_KEYS } from "@/hooks/useConstants.ts";

export const useDashboardStats = () => {
    return useQuery({
        queryKey: QUERY_KEYS.DASHBOARD_STATS,
        queryFn: () => apiService.getDashboardStats(),
    });
};

export const useAdminStats = (enabled: boolean) => {
    return useQuery({
        queryKey: QUERY_KEYS.ADMIN_STATS,
        queryFn: () => apiService.getAdminStats(),
        enabled,
    });
};

export const useRecentActivity = () => {
    return useQuery({
        queryKey: QUERY_KEYS.RECENT_ACTIVITY,
        queryFn: () => apiService.getRecentActivity(),
    });
};

export const useActiveScenes = () => {
    return useQuery({
        queryKey: QUERY_KEYS.ACTIVE_SCENES,
        queryFn: async () => {
            const [globalScenes, userScenes] = await Promise.all([
                apiService.getGlobalScenes(),
                apiService.getUserScenes()
            ]);

            const allScenes = [...globalScenes, ...userScenes];
            return allScenes.map(scene => ({
                name: scene.name,
                rooms: Array.isArray(scene.rooms)
                    ? scene.rooms.map(room =>
                        typeof room === 'object' && room !== null ? room.name : String(room)
                    )
                    : ['Alle ruimten'],
                active: scene.active || false
            }));
        },
    });
};