import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import type {Room} from "@/types";
import apiService from "@/services/api.ts";
import {toast} from "sonner";
import {QUERY_KEYS} from "@/hooks/useConstants.ts";


export const useRoom = (id: number) => {
    return useQuery({
        queryKey: QUERY_KEYS.ROOM(id),
        queryFn: () => apiService.getRoomsByFloor(id),
        enabled: !!id,
    });
};

export const useRooms = () => {
    return useQuery({
        queryKey: QUERY_KEYS.ROOMS,
        queryFn: () => apiService.getRooms(),
    });
};

export const useCreateRoom = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (room: Omit<Room, 'id'>) => apiService.createRoom(room),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.ROOMS});
            toast.success('Kamer succesvol aangemaakt');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};


export const useUpdateRoom = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({id, ...room}: Partial<Room> & { id: number }) =>
            apiService.updateRoom(id, room),
        onSuccess: (_, variables) => {
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.ROOMS});
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.ROOM(variables.id)});
            toast.success('Kamer succesvol bijgewerkt');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};

export const useDeleteRoom = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => apiService.deleteRoom(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.ROOMS});
            toast.success('Kamer succesvol verwijderd');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};