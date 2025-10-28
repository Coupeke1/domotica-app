import {AnimatePresence} from "framer-motion";
import {Button} from "@/components/ui/button";
import {Plus, Settings} from "lucide-react";
import {useGlobalScenes, useUserScenes,} from "@/hooks/scenes/useScenes.ts";
import {useAutoActivateScenes} from "@/hooks/scenes/useAutoActivateScene.ts";
import {isTimeInSlot, normalizeToHHMM} from "@/helpers/timeUtils.ts";
import {useSceneManagement} from "@/hooks/scenes/useSceneManagement.ts";
import {filterUserScenes, getDeviceCount} from "@/helpers/sceneUtils.ts";
import type {BaseScene} from "@/types";
import {ActiveSceneCard} from "@/components/scenes/ActiveSceneCard.tsx";
import {SceneSection} from "@/components/scenes/SceneSection.tsx";
import {EmptyScenesState} from "@/components/scenes/EmptyScenesState.tsx";
import {SceneDialogs} from "@/components/scenes/SceneDialog.tsx";
import {ErrorScenesState} from "@/components/scenes/ErrorScenesState.tsx";
import {LoadingScenesState} from "@/components/scenes/LoadingScenesState.tsx";

export const Scenes = () => {
    const {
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
    } = useSceneManagement();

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

    useAutoActivateScenes();

    if (errorUserScenes || errorGlobalScenes) {
        return <ErrorScenesState/>;
    }

    if (isLoadingUserScenes || isLoadingGlobalScenes) {
        return <LoadingScenesState/>;
    }

    const allScenes = [...userScenes, ...globalScenes];
    const displayUserScenes = filterUserScenes(userScenes, isAdmin, user?.id);
    const activeScene = allScenes.find((s) => !!s.active);

    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();

    const inTimeWindow = (scene: BaseScene) =>
        isTimeInSlot(scene.startHour, scene.endHour, nowMin);

    const displayTimeRange = (scene: BaseScene) =>
        `${normalizeToHHMM(scene.startHour) ?? "—"} — ${normalizeToHHMM(scene.endHour) ?? "—"}`;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Scènes</h2>
                    <p className="text-muted-foreground">
                        Beheer en activeer vooraf ingestelde configuraties
                    </p>
                </div>

                <Button onClick={openCreate}>
                    <Plus className="w-4 h-4 mr-2"/>
                    Nieuwe scène
                </Button>
            </div>

            <AnimatePresence mode="wait">
                {activeScene && (
                    <ActiveSceneCard
                        activeScene={activeScene}
                        deactivatingSceneId={deactivatingSceneId}
                        onDeactivate={handleDeactivate}
                        getDeviceCount={getDeviceCount}
                    />
                )}
            </AnimatePresence>

            <SceneSection
                title={isAdmin ? "Alle persoonlijke scènes" : "Mijn scènes"}
                scenes={displayUserScenes}
                currentUserName={user?.username}
                isAdmin={isAdmin}
                activatingSceneId={activatingSceneId}
                deactivatingSceneId={deactivatingSceneId}
                onEdit={openEdit}
                onDelete={handleDelete}
                onActivate={handleActivate}
                onDeactivate={handleDeactivate}
                inTimeWindow={inTimeWindow}
                displayTimeRange={displayTimeRange}
            />

            {globalScenes.length > 0 && (
                <SceneSection
                    title="Globale scènes"
                    scenes={globalScenes}
                    currentUserName={user?.username}
                    isAdmin={isAdmin}
                    activatingSceneId={activatingSceneId}
                    deactivatingSceneId={deactivatingSceneId}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onActivate={handleActivate}
                    onDeactivate={handleDeactivate}
                    inTimeWindow={inTimeWindow}
                    displayTimeRange={displayTimeRange}
                    icon={<Settings className="w-4 h-4 text-muted-foreground"/>}
                />
            )}

            {allScenes.length === 0 && (
                <EmptyScenesState onCreate={openCreate}/>
            )}

            <SceneDialogs
                isCreateOpen={isCreateOpen}
                isEditOpen={isEditOpen}
                editingScene={editingScene}
                onCreateClose={closeCreate}
                onEditClose={closeEdit}
                onCreateSubmit={handleCreateSubmit}
                onEditSubmit={handleUpdateSubmit}
                createLoading={createUserScene.isPending || createGlobalScene.isPending}
                updateLoading={updateScene.isPending}
            />
        </div>
    );
};