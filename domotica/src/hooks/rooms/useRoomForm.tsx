import {create} from "zustand";
import type {Room} from "@/types";

type RoomFormState = {
    isCreateOpen: boolean;
    isEditOpen: boolean;
    editingRoom: Room | null;
    openCreate: () => void;
    closeCreate: () => void;
    openEdit: (room: Room) => void;
    closeEdit: () => void;
};

export const useRoomFormStore = create<RoomFormState>((set) => ({
    isCreateOpen: false,
    isEditOpen: false,
    editingRoom: null,
    openCreate: () => set({isCreateOpen: true, isEditOpen: false}),
    closeCreate: () => set({isCreateOpen: false}),
    openEdit: (room: Room) => set({isEditOpen: true, isCreateOpen: false, editingRoom: room}),
    closeEdit: () => set({isEditOpen: false, editingRoom: null}),
}));
