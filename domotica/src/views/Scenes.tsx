import React, {useMemo, useState} from "react";
import {Card, CardContent,} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {useAuth} from "@/contexts/AuthContext";
import {Palette, Plus, Settings,} from "lucide-react";
import SceneCard from "@/components/scenes/SceneCard";
import {SceneFormDialog} from "@/components/scenes/SceneFormDialog";
import {
    useActivateScene,
    useCreateGlobalScene,
    useCreateUserScene,
    useDeleteScene,
    useGlobalScenes,
    useUpdateScene,
    useUserScenes
} from "@/hooks/scenes/useScenes.tsx";
import {useSceneFormStore} from "@/hooks/scenes/useSceneForm.tsx";


export const Scenes: React.FC = () => {
    const {user} = useAuth();
    const isAdmin = user?.role === "admin";

    // scenes hooks
    const {data: userScenes = []} = useUserScenes(user?.id);
    const {data: globalScenes = []} = useGlobalScenes();

    // mutations
    const createUserScene = useCreateUserScene();
    const createGlobalScene = useCreateGlobalScene();
    const updateScene = useUpdateScene();
    const deleteScene = useDeleteScene();
    const activateScene = useActivateScene();

    // zustand store to open dialog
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

    const allScenes = useMemo(() => [...userScenes, ...(isAdmin ? globalScenes : [])], [userScenes, globalScenes, isAdmin]);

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
            await updateScene.mutateAsync({id: Number((editingScene as any).id), scene: data, isGlobal});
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

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Scènes</h2>
                    <p className="text-muted-foreground">Beheer en activeer vooraf ingestelde configuraties</p>
                </div>

                <Button onClick={() => openCreate()}>
                    <Plus className="w-4 h-4 mr-2"/>
                    Nieuwe scène
                </Button>
            </div>

            {allScenes.some((s) => (s as any).active) && (
                <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"/>
                            <div>
                                <p className="font-medium">
                                    Scène "{allScenes.find((s) => (s as any).active)?.name}" is momenteel actief
                                </p>
                                <p className="text-sm text-blue-600">
                                    {(allScenes.find((s) => (s as any).active)?.devices) ?? 0} apparaten worden beheerd
                                </p>
                            </div>
                            <Button variant="outline" size="sm" className="ml-auto">Deactiveren</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div>
                <h3 className="mb-4">Mijn scènes</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                    {userScenes.map((scene) => (
                        <SceneCard
                            key={(scene as any).id}
                            scene={scene}
                            currentUserName={user?.username}
                            isAdmin={isAdmin}
                            activating={activatingSceneId === Number((scene as any).id)}
                            onEdit={(s) => openEdit(s)}
                            onDelete={(id, isGlobal) => handleDelete(id, isGlobal)}
                            onActivate={(id, isGlobal) => handleActivate(id, isGlobal)}
                        />
                    ))}
                </div>
            </div>

            {isAdmin && globalScenes.length > 0 && (
                <div>
                    <h3 className="mb-4 flex items-center gap-2">
                        <Settings className="w-4 h-4"/>
                        Globale scènes
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                        {globalScenes.map((scene) => (
                            <SceneCard
                                key={(scene as any).id}
                                scene={scene}
                                currentUserName={user?.username}
                                isAdmin={isAdmin}
                                activating={activatingSceneId === Number((scene as any).id)}
                                onEdit={(s) => openEdit(s)}
                                onDelete={(id, isGlobal) => handleDelete(id, isGlobal)}
                                onActivate={(id, isGlobal) => handleActivate(id, isGlobal)}
                            />
                        ))}
                    </div>
                </div>
            )}

            {allScenes.length === 0 && (
                <Card>
                    <CardContent className="p-8 text-center">
                        <Palette className="w-12 h-12 mx-auto text-muted-foreground mb-4"/>
                        <p className="text-lg font-medium mb-2">Geen scènes gevonden</p>
                        <p className="text-muted-foreground mb-4">Maak uw eerste scène om snel meerdere apparaten te
                            bedienen</p>

                        <Button onClick={() => openCreate()}>
                            <Plus className="w-4 h-4 mr-2"/>
                            Eerste scène maken
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Create Dialog */}
            <Dialog open={isCreateOpen} onOpenChange={(open) => !open && closeCreate()}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Nieuwe scène maken</DialogTitle>
                    </DialogHeader>

                    <SceneFormDialog
                        initialData={null}
                        onSubmit={handleCreateSubmit}
                        isLoading={createUserScene.isLoading || createGlobalScene.isLoading}
                    />
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={(open) => !open && closeEdit()}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Scène bewerken</DialogTitle>
                    </DialogHeader>

                    <SceneFormDialog
                        initialData={editingScene ?? null}
                        onSubmit={handleUpdateSubmit}
                        isLoading={updateScene.isLoading}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};
