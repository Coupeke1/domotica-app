import {useQuery} from '@tanstack/react-query';
import apiService from "@/services/api.ts";
import {QUERY_KEYS} from "@/hooks/useConstants.ts";


export const useLogs = () => {
    return useQuery({
        queryKey: QUERY_KEYS.LOGS,
        queryFn: () => apiService.getLogs(),
        staleTime: 1000 * 30,
    });
};

export const useControls = () => {
    return useQuery({
        queryKey: QUERY_KEYS.CONTROLS,
        queryFn: () => apiService.getControls(),
        staleTime: 1000 * 60 * 5,
    });
};
