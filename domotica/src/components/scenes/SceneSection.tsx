import SceneCard from "@/components/scenes/SceneCard";
import type {BaseScene} from "@/types";
import React from "react";

interface SceneSectionProps {
    title: string;
    scenes: BaseScene[];
    currentUserName?: string;
    isAdmin: boolean;
    activatingSceneId: number | null;
    deactivatingSceneId: number | null;
    onEdit: (scene: BaseScene) => void;
    onDelete: (id: number, isGlobal?: boolean) => void;
    onActivate: (id: number, isGlobal?: boolean) => void;
    onDeactivate: (id: number, isGlobal?: boolean) => void;
    inTimeWindow: (scene: BaseScene) => boolean;
    displayTimeRange: (scene: BaseScene) => string;
    icon?: React.ReactNode;
}

export const SceneSection = ({
                                 title,
                                 scenes,
                                 currentUserName,
                                 isAdmin,
                                 activatingSceneId,
                                 deactivatingSceneId,
                                 onEdit,
                                 onDelete,
                                 onActivate,
                                 onDeactivate,
                                 inTimeWindow,
                                 displayTimeRange,
                                 icon,
                             }: SceneSectionProps) => {
    if (scenes.length === 0) return null;

    return (
        <div>
            <h3 className="mb-3 flex items-center gap-2">
                {icon}
                {title}
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
                {scenes.map((scene) => (
                    <SceneCard
                        key={scene.id}
                        scene={scene}
                        currentUserName={currentUserName}
                        isAdmin={isAdmin}
                        activating={activatingSceneId === Number(scene.id)}
                        deactivating={deactivatingSceneId === Number(scene.id)}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onActivate={onActivate}
                        onDeactivate={onDeactivate}
                        inTimeWindow={inTimeWindow(scene)}
                        displayTimeRange={displayTimeRange(scene)}
                    />
                ))}
            </div>
        </div>
    );
};