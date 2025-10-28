import { create } from "zustand";
import type { GlobalScene, UserScene } from "@/types";

type SceneFormState = {
    isCreateOpen: boolean;
    isEditOpen: boolean;
    editingScene: UserScene | GlobalScene | null;
    openCreate: () => void;
    closeCreate: () => void;
    openEdit: (scene: UserScene | GlobalScene) => void;
    closeEdit: () => void;
};

export const useSceneFormStore = create<SceneFormState>((set) => ({
    isCreateOpen: false,
    isEditOpen: false,
    editingScene: null,
    openCreate: () =>
        set({ isCreateOpen: true, isEditOpen: false, editingScene: null }),
    closeCreate: () => set({ isCreateOpen: false }),
    openEdit: (scene: UserScene | GlobalScene) =>
        set({ isEditOpen: true, isCreateOpen: false, editingScene: scene }),
    closeEdit: () => set({ isEditOpen: false, editingScene: null }),
}));
