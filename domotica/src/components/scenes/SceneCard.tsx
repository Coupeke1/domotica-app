import React from "react";
import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Badge} from "@/components/ui/badge";
import {Edit2, Trash2, Zap} from "lucide-react";
import type {UserScene, GlobalScene} from "@/types";

interface SceneCardProps {
    scene: UserScene | GlobalScene;
    currentUserName?: string;
    isAdmin: boolean;
    activating: boolean;
    deactivating: boolean;
    onEdit: (scene: UserScene | GlobalScene) => void;
    onDelete: (id: number, isGlobal?: boolean) => void;
    onActivate: (id: number, isGlobal?: boolean) => void;
    onDeactivate: (id: number, isGlobal?: boolean) => void;
}

const SceneCard: React.FC<SceneCardProps> = ({
                                                 scene,
                                                 currentUserName,
                                                 isAdmin,
                                                 activating,
                                                 deactivating,
                                                 onEdit,
                                                 onDelete,
                                                 onActivate,
                                                 onDeactivate
                                             }) => {
    const isGlobal = (scene as any).isGlobal || (scene as any).owner === "System";
    const isOwner = !isGlobal && (scene as any).owner === currentUserName;
    const canEdit = isAdmin || isOwner;

    const getDeviceCount = (): number => {
        if (typeof scene.devices === "number") return scene.devices;
        if (Array.isArray(scene.devices)) return scene.devices.length;
        return Array.isArray(scene.controls) ? scene.controls.length : 0;
    };

    return (
        <Card className={`relative ${scene.active ? 'ring-2 ring-blue-500' : ''}`}>
            {scene.active && (
                <div className="absolute top-2 right-2">
                    <Badge variant="default" className="bg-green-500">
                        Actief
                    </Badge>
                </div>
            )}

            <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-lg">{scene.name}</h3>
                    {isGlobal && (
                        <Badge variant="secondary" className="ml-2">
                            Globaal
                        </Badge>
                    )}
                </div>

                {scene.description && (
                    <p className="text-sm text-muted-foreground mb-3">{scene.description}</p>
                )}

                <div className="flex items-center text-sm text-muted-foreground mb-4">
                    <Zap className="w-4 h-4 mr-1"/>
                    <span>{getDeviceCount()} apparaat{getDeviceCount() !== 1 ? 'en' : ''}</span>
                </div>

                <div className="flex gap-2">
                    {scene.active ? (
                        <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => onDeactivate(Number(scene.id), isGlobal)}
                            disabled={deactivating}
                        >
                            {deactivating ? "Bezig..." : "Deactiveren"}
                        </Button>
                    ) : (
                        <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => onActivate(Number(scene.id), isGlobal)}
                            disabled={activating}
                        >
                            {activating ? "Bezig..." : "Activeren"}
                        </Button>
                    )}

                    {canEdit && (
                        <>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onEdit(scene)}
                            >
                                <Edit2 className="w-4 h-4"/>
                            </Button>
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => onDelete(Number(scene.id), isGlobal)}
                            >
                                <Trash2 className="w-4 h-4"/>
                            </Button>
                        </>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default SceneCard;