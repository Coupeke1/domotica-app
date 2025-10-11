import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import type {Control, ControlValue} from "@/types";
import apiService from "@/services/api.ts";
import {toast} from "sonner";
import {QUERY_KEYS} from "@/hooks/useConstants.ts";


export const useControl = (id: number) => {
    return useQuery({
        queryKey: QUERY_KEYS.CONTROL(id),
        queryFn: () => apiService.getControlsByRoom(id),
        enabled: !!id,
    });
};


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
            toast.success('apperaat succesvol aangemaakt');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};


export const useUpdateControl = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({id, ...Control}: Partial<Control> & { id: number }) =>
            apiService.updateControl(id, Control),
        onSuccess: (_, variables) => {
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.CONTROL(variables.id)});
            toast.success('Verdieping succesvol bijgewerkt');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};

export const useUpdateControlValue = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({controlId, value}: { controlId: number; value: ControlValue }) => {

            return apiService.updateControlValue(controlId, value);
        },
        onSuccess: (updatedControl) => {

            queryClient.setQueryData<Control[]>(['controls'], (old) =>
                old?.map(control =>
                    control.id === updatedControl.id ? updatedControl : control
                )
            );

            queryClient.setQueryData<Control[]>(
                ['controls-by-room', updatedControl.room],
                (old) => old?.map(control =>
                    control.id === updatedControl.id ? updatedControl : control
                )
            );

            toast.success(`Succesvol ${updatedControl.name} geüpdate`);
        },
        onError: () => {
            toast.error('Niet gelukt om apperaat te updaten');
        }
    });
};

export const useDeleteControl = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => apiService.deleteControl(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: QUERY_KEYS.CONTROLS});
            toast.success('apperaat succesvol verwijderd');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });
};