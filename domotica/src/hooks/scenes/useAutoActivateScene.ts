import {useEffect, useRef} from "react";
import {useQueryClient} from "@tanstack/react-query";
import {useAuth} from "@/contexts/AuthContext";
import {apiService} from "@/services/api";
import {QUERY_KEYS} from "@/hooks/useConstants";
import {isTimeInSlot} from "@/helpers/timeUtils.ts";
import type {BaseScene, GlobalScene, UserScene} from "@/types";

export const useAutoActivateScenes = () => {
    const qc = useQueryClient();
    const {user} = useAuth();
    const inFlightRef = useRef(false);

    useEffect(() => {
        let mounted = true;

        const checkAndSync = async () => {
            if (!mounted || inFlightRef.current) return;
            inFlightRef.current = true;

            try {
                const [userScenesRaw, globalScenesRaw] = await Promise.all([
                    apiService.getUserScenes(),
                    apiService.getGlobalScenes(),
                ]);

                const userScenes = (userScenesRaw ?? []) as UserScene[];
                const globalScenes = (globalScenesRaw ?? []) as GlobalScene[];

                const now = new Date();
                const nowMin = now.getHours() * 60 + now.getMinutes();

                const globalMatch = globalScenes.find((s) =>
                    s.startHour && s.endHour && isTimeInSlot(s.startHour, s.endHour, nowMin)
                );

                const personalMatch = userScenes.find(
                    (s) => s.userId === user?.id && s.startHour && s.endHour && isTimeInSlot(s.startHour, s.endHour, nowMin)
                );

                const desired = globalMatch ?? personalMatch ?? null;
                const allScenes = [...userScenes, ...globalScenes] as BaseScene[];

                const scheduledActiveScenes = allScenes.filter(
                    (s) => s.active && s.startHour && s.endHour && s.activatedBy === "SYSTEM"
                );

                const isSceneGlobal = (s: BaseScene) => !!s.isGlobal || s.owner === "System";

                if (desired) {
                    const alreadyActive = allScenes.some((s) => s.active && s.id === desired.id);
                    if (!alreadyActive) {
                        const activateIsGlobal = !!(globalMatch && globalMatch.id === desired.id);
                        await apiService.activateScene(desired.id!, activateIsGlobal, "SYSTEM");
                    }

                    const toDeactivate = scheduledActiveScenes.filter((s) => s.id !== desired.id);
                    if (toDeactivate.length > 0) {
                        await Promise.allSettled(
                            toDeactivate.map((s) => apiService.deactivateScene(s.id!, isSceneGlobal(s), "SYSTEM"))
                        );
                    }
                } else {
                    if (scheduledActiveScenes.length > 0) {
                        await Promise.allSettled(
                            scheduledActiveScenes.map((s) => apiService.deactivateScene(s.id!, isSceneGlobal(s), "SYSTEM"))
                        );
                    }
                }

                void qc.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
                void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
                void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
            } catch (e) {
                console.error("useAutoActivateScenes error:", e);
            } finally {
                inFlightRef.current = false;
            }
        };

        void checkAndSync();
        const id = setInterval(checkAndSync, 60000);

        return () => {
            mounted = false;
            clearInterval(id);
        };
    }, [qc, user]);
};
