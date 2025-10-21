import {useEffect, useRef} from "react";
import {useQueryClient} from "@tanstack/react-query";
import {useAuth} from "@/contexts/AuthContext";
import {apiService} from "@/services/api";
import {QUERY_KEYS} from "@/hooks/useConstants";
import {isTimeInSlot} from "@/helpers/timeUtils.ts";


export const useAutoActivateScenes = () => {
    const qc = useQueryClient();
    const {user} = useAuth();
    const inFlightRef = useRef(false);

    useEffect(() => {
        let mounted = true;

        const checkAndSync = async () => {
            if (!mounted) return;
            if (inFlightRef.current) return;
            inFlightRef.current = true;

            try {
                const [userScenes, globalScenes] = await Promise.all([
                    apiService.getUserScenes(),
                    apiService.getGlobalScenes(),
                ]);

                const now = new Date();
                const nowMin = now.getHours() * 60 + now.getMinutes();

                const globalMatch = (globalScenes ?? []).find((s) =>
                    s.startHour && s.endHour && isTimeInSlot(s.startHour, s.endHour, nowMin)
                );

                const personalMatch = (userScenes ?? []).find(
                    (s) => s.userId === user?.id && s.startHour && s.endHour && isTimeInSlot(s.startHour, s.endHour, nowMin)
                );

                const desired = globalMatch ?? personalMatch ?? null;

                const currentlyActive = ([...userScenes, ...globalScenes] as any[]).find((s) => !!s.active);

                if (desired && (!currentlyActive || currentlyActive.id !== desired.id)) {
                    const isGlobal = !!globalMatch && globalMatch.id === desired.id;
                    await apiService.activateScene(desired.id!, isGlobal);
                    void qc.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
                    void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
                    void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
                }

                if (!desired && currentlyActive) {
                    const isGlobal = !!currentlyActive.isGlobal || (currentlyActive.owner === "System");
                    await apiService.deactivateScene(currentlyActive.id!, isGlobal);
                    void qc.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
                    void qc.invalidateQueries({queryKey: QUERY_KEYS.USER_SCENES_ALL});
                    void qc.invalidateQueries({queryKey: QUERY_KEYS.GLOBAL_SCENES});
                }
            } catch (e) {
                console.error("useAutoActivateScenes error:", e);
            } finally {
                inFlightRef.current = false;
            }
        };

        void checkAndSync();
        const id = setInterval(checkAndSync, 30_000);

        return () => {
            mounted = false;
            clearInterval(id);
        };
    }, [qc, user]);
};
