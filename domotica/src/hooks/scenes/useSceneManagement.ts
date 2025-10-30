import {useState} from "react";
import {useAuth} from "@/contexts/AuthContext";
import {
    useActivateScene,
    useCreateGlobalScene,
    useCreateUserScene,
    useDeactivateScene,
    useDeleteScene,
    useUpdateScene,
} from "@/hooks/scenes/useScenes.ts";
import {useSceneFormStore} from "@/hooks/scenes/useSceneForm.ts";

export const useSceneManagement = () => {
    const {user} = useAuth();
    const isAdmin = user?.role === "admin";

    const createUserScene = useCreateUserScene();
    const createGlobalScene = useCreateGlobalScene();
    const updateScene = useUpdateScene();
    const deleteScene = useDeleteScene();
    const activateScene = useActivateScene();
    const deactivateScene = useDeactivateScene();

    const {
        isCreateOpen,
        isEditOpen,
        editingScene,
        openCreate,
        closeCreate,
        openEdit,
        closeEdit,
    } = useSceneFormStore();

    const [activatingSceneId, setActivatingSceneId] = useState<number | null>(null);
    const [deactivatingSceneId, setDeactivatingSceneId] = useState<number | null>(null);

    const handleCreateSubmit = async (data: any) => {
        try {
            if (data.isGlobal && isAdmin) {
                await createGlobalScene.mutateAsync(data);
            } else {
                const payload = {
                    ...data,
                    userId: Number(user?.id ?? 0),
                    owner: user?.username ?? "",
                };
                await createUserScene.mutateAsync(payload);
            }
            closeCreate();
        } catch (err) {
            console.error("Failed to create scene", err);
        }
    };

    const handleUpdateSubmit = async (data: any) => {
        if (!editingScene) return;
        try {
            const isGlobal = !!data.isGlobal || (editingScene as any).isGlobal || (editingScene as any).owner === "System";

            const updateData = {
                ...data,
                id: (editingScene as any).id,
                ...(!isGlobal && {
                    userId: (editingScene as any).userId,
                    owner: (editingScene as any).owner,
                }),
            };

            await updateScene.mutateAsync({
                id: Number((editingScene as any).id),
                scene: updateData,
                isGlobal,
            });
            closeEdit();
        } catch (err) {
            console.error("Failed to update scene", err);
        }
    };

    const handleDelete = async (id: number, isGlobal?: boolean) => {
        try {
            await deleteScene.mutateAsync({id, isGlobal: !!isGlobal});
        } catch (err) {
            console.error("Failed to delete", err);
        }
    };

    const handleActivate = async (id: number, isGlobal?: boolean) => {
        setActivatingSceneId(id);
        try {
            await activateScene.mutateAsync({
                id,
                isGlobal: !!isGlobal,
                activatedBy: user?.username ?? null,
            });
        } catch (err) {
            console.error("Failed to activate", err);
        } finally {
            setTimeout(() => setActivatingSceneId(null), 800);
        }
    };

    const handleDeactivate = async (id: number, isGlobal?: boolean) => {
        setDeactivatingSceneId(id);
        try {
            await deactivateScene.mutateAsync({id, isGlobal: !!isGlobal, deactivatedBy: user?.username ?? null});
        } catch (err) {
            console.error("Failed to deactivate", err);
        } finally {
            setTimeout(() => setDeactivatingSceneId(null), 800);
        }
    };

    return {
        user,
        isAdmin,
        isCreateOpen,
        isEditOpen,
        editingScene,
        openCreate,
        closeCreate,
        openEdit,
        closeEdit,
        activatingSceneId,
        deactivatingSceneId,
        handleCreateSubmit,
        handleUpdateSubmit,
        handleDelete,
        handleActivate,
        handleDeactivate,
        createUserScene,
        createGlobalScene,
        updateScene,
    };
};