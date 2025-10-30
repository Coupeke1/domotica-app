import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import type {Control} from "@/types";
import apiService from "@/services/api.ts";
import {toast} from "sonner";
import {QUERY_KEYS} from "@/hooks/useConstants.ts";

export const useControls = () => {
    return useQuery({
        queryKey: QUERY_KEYS.CONTROLS,
        queryFn: () => apiService.getControls(),
    });
};

export const useCreateControl = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (Control: Omit<Control, 'id'>) => apiService.createControl(Control),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
            toast.success('apparaat succesvol aangemaakt');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};


export const useUpdateControl = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({id, ...control}: Partial<Control> & { id: number }) =>
            apiService.updateControl(id, control),
        onSuccess: (_, variables) => {
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.CONTROL(variables.id)});
            toast.success('Apparaat succesvol bijgewerkt');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};
export const useDeleteControl = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => apiService.deleteControl(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
            toast.success('apparaat succesvol verwijderd');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};