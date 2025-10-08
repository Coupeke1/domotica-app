import { create } from "zustand";
import type { Floor } from "@/types";

type FloorFormState = {
    isCreateOpen: boolean;
    isEditOpen: boolean;
    editingFloor: Floor | null;
    openCreate: () => void;
    closeCreate: () => void;
    openEdit: (floor: Floor) => void;
    closeEdit: () => void;
};

export const useFloorFormStore = create<FloorFormState>((set) => ({
    isCreateOpen: false,
    isEditOpen: false,
    editingFloor: null,
    openCreate: () => set({ isCreateOpen: true, isEditOpen: false }),
    closeCreate: () => set({ isCreateOpen: false }),
    openEdit: (floor: Floor) => set({ isEditOpen: true, isCreateOpen: false, editingFloor: floor }),
    closeEdit: () => set({ isEditOpen: false, editingFloor: null }),
}));
