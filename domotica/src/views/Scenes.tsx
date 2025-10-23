import React, {useMemo, useState} from "react";
import {AnimatePresence, motion} from "framer-motion";
import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {useAuth} from "@/contexts/AuthContext";
import {Palette, Plus, Settings} from "lucide-react";
import SceneCard from "@/components/scenes/SceneCard";
import {
    useActivateScene,
    useCreateGlobalScene,
    useCreateUserScene,
    useDeactivateScene,
    useDeleteScene,
    useGlobalScenes,
    useUpdateScene,
    useUserScenes,
} from "@/hooks/scenes/useScenes.tsx";
import {useSceneFormStore} from "@/hooks/scenes/useSceneForm.tsx";
import type {BaseScene, GlobalScene, UserScene} from "@/types";
import {isTimeInSlot, normalizeToHHMM} from "@/helpers/timeUtils.ts";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,} from "@/components/ui/dialog.tsx";
import {SceneFormDialog} from "@/components/scenes/SceneFormDialog.tsx";
import {useAutoActivateScenes} from "@/hooks/scenes/useAutoActivateScene.tsx";

export const Scenes: React.FC = () => {
    const {user} = useAuth();
    const isAdmin = user?.role === "admin";

    const {
        data: userScenes = [],
        isLoading: isLoadingUserScenes,
        error: errorUserScenes,
    } = useUserScenes(isAdmin ? undefined : user?.id);

    const {
        data: globalScenes = [],
        isLoading: isLoadingGlobalScenes,
        error: errorGlobalScenes,
    } = useGlobalScenes();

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

    useAutoActivateScenes();

    const [activatingSceneId, setActivatingSceneId] = useState<number | null>(null);
    const [deactivatingSceneId, setDeactivatingSceneId] = useState<number | null>(null);

    const allScenes = useMemo(
        () => [...userScenes, ...globalScenes] as Array<UserScene | GlobalScene>,
        [userScenes, globalScenes]
    );

    const getDeviceCount = (scene: BaseScene): number => {
        if (typeof scene.devices === "number") return scene.devices;
        if (Array.isArray(scene.devices)) return scene.devices.length;
        return Array.isArray(scene.controls) ? scene.controls.length : 0;
    };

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
            const isGlobal =
                !!data.isGlobal ||
                (editingScene as any).isGlobal ||
                (editingScene as any).owner === "System";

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
            await activateScene.mutateAsync({id, isGlobal: !!isGlobal});
        } catch (err) {
            console.error("Failed to activate", err);
        } finally {
            setTimeout(() => setActivatingSceneId(null), 800);
        }
    };

    const handleDeactivate = async (id: number, isGlobal?: boolean) => {
        setDeactivatingSceneId(id);
        try {
            await deactivateScene.mutateAsync({id, isGlobal: !!isGlobal});
        } catch (err) {
            console.error("Failed to deactivate", err);
        } finally {
            setTimeout(() => setDeactivatingSceneId(null), 800);
        }
    };

    if (errorUserScenes || errorGlobalScenes) {
        return (
            <div className="p-6 text-center">
                <p className="text-red-600 dark:text-red-400">
                    Er is een fout opgetreden bij het laden van scènes.
                </p>
                <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => window.location.reload()}
                >
                    Opnieuw proberen
                </Button>
            </div>
        );
    }

    if (isLoadingUserScenes || isLoadingGlobalScenes) {
        return (
            <div className="p-4 lg:p-6 space-y-4">
                {/* skeletons: light + dark variants */}
                <div className="h-8 w-32 rounded animate-pulse bg-gray-200 dark:bg-zinc-800"/>
                <div className="h-40 w-full rounded-lg animate-pulse bg-gray-200 dark:bg-zinc-800"/>
            </div>
        );
    }

    const activeScene = allScenes.find((s) => !!s.active);

    const displayUserScenes = isAdmin
        ? userScenes
        : userScenes.filter((scene) => (scene as any).userId === user?.id);

    const hasUserScenes = displayUserScenes.length > 0;
    const hasGlobalScenes = globalScenes.length > 0;

    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();

    return (
        <div className="p-4 lg:p-6 space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold">Scènes</h2>
                    <p className="text-muted-foreground">
                        Beheer en activeer vooraf ingestelde configuraties
                    </p>
                </div>

                <Button onClick={() => openCreate()}>
                    <Plus className="w-4 h-4 mr-2"/>
                    Nieuwe scène
                </Button>
            </div>

            {/* Animated active scene */}
            <AnimatePresence mode="wait">
                {activeScene && (
                    <motion.div
                        key={activeScene.id}
                        initial={{opacity: 0, scale: 0.95, y: -10}}
                        animate={{opacity: 1, scale: 1, y: 0}}
                        exit={{opacity: 0, scale: 0.9, y: -10}}
                        transition={{duration: 0.35, ease: "easeInOut"}}
                    >
                        {/* Use light/dark paired classes */}
                        <Card className="bg-blue-50 border-blue-200 shadow-md dark:bg-zinc-900 dark:border-zinc-800">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <motion.div
                                        className="w-3 h-3 rounded-full bg-blue-500 dark:bg-blue-400"
                                        animate={{scale: [1, 1.4, 1]}}
                                        transition={{
                                            duration: 1.5,
                                            repeat: Infinity,
                                        }}
                                    />
                                    <div>
                                        <p className="font-medium text-foreground">
                                            Scène "{activeScene.name}" is momenteel actief
                                        </p>
                                        <p className="text-sm text-blue-600 dark:text-blue-300">
                                            {getDeviceCount(activeScene)} apparaten worden
                                            beheerd
                                        </p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="ml-auto"
                                        onClick={() =>
                                            handleDeactivate(
                                                Number(activeScene.id),
                                                (activeScene as any).isGlobal ||
                                                (activeScene as any).owner === "System"
                                            )
                                        }
                                        disabled={
                                            deactivatingSceneId === Number(activeScene.id)
                                        }
                                    >
                                        {deactivatingSceneId === Number(activeScene.id)
                                            ? "Bezig..."
                                            : "Deactiveren"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {hasUserScenes && (
                <div>
                    <h3 className="mb-3 text-base font-semibold">
                        {isAdmin ? "Alle persoonlijke scènes" : "Mijn scènes"}
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                        {displayUserScenes.map((scene, i) => (
                            <SceneCard
                                key={scene.id ?? `user-${i}`}
                                scene={scene}
                                currentUserName={user?.username}
                                isAdmin={isAdmin}
                                activating={
                                    activatingSceneId === Number(scene.id ?? -1)
                                }
                                deactivating={
                                    deactivatingSceneId === Number(scene.id ?? -1)
                                }
                                onEdit={(s) => openEdit(s)}
                                onDelete={(id, isGlobal) =>
                                    handleDelete(id, isGlobal)
                                }
                                onActivate={(id, isGlobal) =>
                                    handleActivate(id, isGlobal)
                                }
                                onDeactivate={(id, isGlobal) =>
                                    handleDeactivate(id, isGlobal)
                                }
                                inTimeWindow={isTimeInSlot(
                                    scene.startHour ?? null,
                                    scene.endHour ?? null,
                                    nowMin
                                )}
                                displayTimeRange={`${normalizeToHHMM(
                                    scene.startHour ?? null
                                ) ?? "—"} — ${
                                    normalizeToHHMM(scene.endHour ?? null) ?? "—"
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}

            {hasGlobalScenes && (
                <div>
                    <h3 className="mb-3 flex items-center gap-2 text-base font-semibold">
                        <Settings className="w-4 h-4 text-muted-foreground"/>
                        Globale scènes
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                        {globalScenes.map((scene, i) => (
                            <SceneCard
                                key={scene.id ?? `global-${i}`}
                                scene={scene}
                                currentUserName={user?.username}
                                isAdmin={isAdmin}
                                activating={
                                    activatingSceneId === Number(scene.id ?? -1)
                                }
                                deactivating={
                                    deactivatingSceneId === Number(scene.id ?? -1)
                                }
                                onEdit={(s) => openEdit(s)}
                                onDelete={(id, isGlobal) =>
                                    handleDelete(id, isGlobal)
                                }
                                onActivate={(id, isGlobal) =>
                                    handleActivate(id, isGlobal)
                                }
                                onDeactivate={(id, isGlobal) =>
                                    handleDeactivate(id, isGlobal)
                                }
                                inTimeWindow={isTimeInSlot(
                                    scene.startHour ?? null,
                                    scene.endHour ?? null,
                                    nowMin
                                )}
                                displayTimeRange={`${normalizeToHHMM(
                                    scene.startHour ?? null
                                ) ?? "—"} — ${
                                    normalizeToHHMM(scene.endHour ?? null) ?? "—"
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}

            {allScenes.length === 0 && (
                <Card className="dark:bg-zinc-900 dark:border-zinc-800">
                    <CardContent className="p-8 text-center">
                        <Palette className="w-12 h-12 mx-auto text-muted-foreground mb-4"/>
                        <p className="text-lg font-medium mb-2 text-foreground">
                            Geen scènes gevonden
                        </p>
                        <p className="text-muted-foreground mb-4">
                            Maak uw eerste scène om snel meerdere apparaten te bedienen
                        </p>

                        <Button onClick={() => openCreate()}>
                            <Plus className="w-4 h-4 mr-2"/>
                            Eerste scène maken
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Dialogs */}
            <Dialog open={isCreateOpen} onOpenChange={(open) => !open && closeCreate()}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Nieuwe scène maken</DialogTitle>
                        <DialogDescription>
                            Maak een nieuwe scène aan om meerdere apparaten tegelijk te
                            bedienen.
                        </DialogDescription>
                    </DialogHeader>
                    <SceneFormDialog
                        initialData={null}
                        onSubmit={handleCreateSubmit}
                        isLoading={createUserScene.isPending || createGlobalScene.isPending}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOpen} onOpenChange={(open) => !open && closeEdit()}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Scène bewerken</DialogTitle>
                        <DialogDescription>
                            Pas de instellingen van deze scène aan.
                        </DialogDescription>
                    </DialogHeader>

                    <SceneFormDialog
                        initialData={editingScene ?? null}
                        onSubmit={handleUpdateSubmit}
                        isLoading={updateScene.isPending}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};