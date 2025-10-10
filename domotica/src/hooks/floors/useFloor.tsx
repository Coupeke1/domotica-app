import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import type {Floor} from "@/types";
import apiService from "@/services/api.ts";
import {toast} from "sonner";
import {QUERY_KEYS} from "@/hooks/useConstants.ts";



export const useFloor = (id: number) => {
    return useQuery({
        queryKey: QUERY_KEYS.FLOOR(id),
        queryFn: () => apiService.getFloorById(id),
        enabled: !!id,
    });
};

export const useFloors = () => {
    return useQuery({
        queryKey: QUERY_KEYS.FLOORS,
        queryFn: () => apiService.getFloors(),
    });
};

export const useCreateFloor = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (floor: Omit<Floor, 'id'>) => apiService.createFloor(floor),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FLOORS });
            toast.success('Verdieping succesvol aangemaakt');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};


export const useUpdateFloor = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, ...floor }: Partial<Floor> & { id: number }) =>
            apiService.updateFloor(id, floor),
        onSuccess: (_, variables) => {
            void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FLOORS });
            void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FLOOR(variables.id) });
            toast.success('Verdieping succesvol bijgewerkt');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};

export const useDeleteFloor = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => apiService.deleteFloor(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FLOORS });
            toast.success('Verdieping succesvol verwijderd');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};