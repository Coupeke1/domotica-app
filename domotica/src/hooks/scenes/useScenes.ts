import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import apiService from "@/services/api.ts";
import {toast} from "sonner";
import {QUERY_KEYS} from "@/hooks/useConstants.ts";
import type {GlobalScene, UserScene} from "@/types";

export const useUserScenes = (userId?: number) => {
    return useQuery({
        queryKey: userId ? QUERY_KEYS.USER_SCENES(userId) : QUERY_KEYS.USER_SCENES_ALL,
        queryFn: () => apiService.getUserScenes(),
        select: (all: UserScene[]) => {
            return userId ? all.filter(s => (s as any).userId === userId) : all;
        },
    });
};

export const useGlobalScenes = () => {
    return useQuery({
        queryKey: QUERY_KEYS.GLOBAL_SCENES,
        queryFn: () => apiService.getGlobalScenes(),
    });
};

export const useCreateUserScene = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (scene: Omit<UserScene, "id">) => apiService.createUserScene(scene),
        onSuccess: () => {
            void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
            void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
            toast.success("Scène succesvol aangemaakt");
        },
        onError: (error: any) => {
            toast.error(error?.message || "Fout bij aanmaken scène");
        },
    });
};

export const useCreateGlobalScene = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (scene: Omit<GlobalScene, "id">) => apiService.createGlobalScene(scene),
        onSuccess: () => {
            void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
            void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
            toast.success("Globale scène succesvol aangemaakt");
        },
        onError: (error: any) => {
            toast.error(error?.message || "Fout bij aanmaken globale scène");
        },
    });
};

export const useUpdateScene = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({id, scene, isGlobal}: {
            id: number;
            scene: Partial<UserScene | GlobalScene>;
            isGlobal: boolean;
        }) => {
            if (isGlobal) {
                return apiService.updateGlobalScene(id, scene as Partial<GlobalScene>);
            } else {
                return apiService.updateUserScene(id, scene as Partial<UserScene>);
            }
        },
        onSuccess: () => {
            void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
            void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
            toast.success("Scène succesvol bijgewerkt");
        },
        onError: (error: any) => {
            toast.error(error?.message || "Fout bij bijwerken scène");
        },
    });
};

export const useDeleteScene = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({id, isGlobal}: { id: number; isGlobal: boolean }) => {
            if (isGlobal) {
                return apiService.deleteGlobalScene(id);
            } else {
                return apiService.deleteUserScene(id);
            }
        },
        onSuccess: () => {
            void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
            void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
            toast.success("Scène succesvol verwijderd");
        },
        onError: (error: any) => {
            toast.error(error?.message || "Fout bij verwijderen scène");
        },
    });
};

export const useActivateScene = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({id, isGlobal, activatedBy}: {
            id: number;
            isGlobal: boolean,
            activatedBy: string | null
        }) => {
            return apiService.activateScene(id, isGlobal, activatedBy);
        },
        onSuccess: () => {
            void qc.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
            void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
            void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
            toast.success("Scène geactiveerd");
        },
        onError: (error: any) => {
            toast.error(error?.message || "Fout bij activeren scène");
        },
    });
};

export const useDeactivateScene = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({id, isGlobal, deactivatedBy}: {
            id: number;
            isGlobal: boolean,
            deactivatedBy: string | null
        }) => {
            return apiService.deactivateScene(id, isGlobal, deactivatedBy);
        },
        onSuccess: () => {
            void qc.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
            void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
            void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
            toast.success("Scène gedeactiveerd");
        },
        onError: (error: any) => {
            toast.error(error?.message || "Fout bij deactiveren scène");
        },
    });
};
