import {create} from "zustand";
import type {Control} from "@/types";

type ControlFormState = {
    isCreateOpen: boolean;
    isEditOpen: boolean;
    editingControl: Control | null;
    openCreate: () => void;
    closeCreate: () => void;
    openEdit: (control: Control) => void;
    closeEdit: () => void;
};

export const useControlFormStore = create<ControlFormState>((set) => ({
    isCreateOpen: false,
    isEditOpen: false,
    editingControl: null,
    openCreate: () => set({isCreateOpen: true, isEditOpen: false}),
    closeCreate: () => set({isCreateOpen: false}),
    openEdit: (control: Control) => set({isEditOpen: true, isCreateOpen: false, editingControl: control}),
    closeEdit: () => set({isEditOpen: false, editingControl: null}),
}));
