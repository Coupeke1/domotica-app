import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Clock, Edit, Pause, Play, Trash2} from "lucide-react";
import type {BaseScene} from "@/types";

interface SceneCardProps {
    scene: BaseScene;
    currentUserName?: string | undefined;
    isAdmin?: boolean;
    activating?: boolean;
    deactivating?: boolean;
    onEdit: (scene: BaseScene) => void;
    onDelete: (id: number, isGlobal?: boolean) => void;
    onActivate: (id: number, isGlobal?: boolean) => void;
    onDeactivate: (id: number, isGlobal?: boolean) => void;
    inTimeWindow?: boolean;
    displayTimeRange?: string;
}

const getDeviceCount = (scene: BaseScene): number => {
    if (typeof scene.devices === "number") return scene.devices;
    if (Array.isArray(scene.devices)) return scene.devices.length;
    return Array.isArray(scene.controls) ? scene.controls.length : 0;
};

const SceneCard = ({
                       scene,
                       currentUserName,
                       isAdmin,
                       activating,
                       deactivating,
                       onEdit,
                       onDelete,
                       onActivate,
                       onDeactivate,
                       inTimeWindow,
                       displayTimeRange,
                   }: SceneCardProps) => {
    const deviceCount = getDeviceCount(scene);
    const isOwnedByCurrent = !!currentUserName && scene.owner === currentUserName;
    const canEdit = isAdmin || isOwnedByCurrent;

    return (
        <Card>
            <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <h4 className="font-medium truncate">{scene.name}</h4>
                            {scene.isGlobal && (
                                <span className="px-2 text-xs rounded bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-300">
                                    Globaal
                                </span>
                            )}
                            {scene.active && (
                                <span className="ml-2 px-2 py-0.5 text-xs rounded bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                                    Actief
                                </span>
                            )}
                            {inTimeWindow && (
                                <span className="ml-2 flex items-center gap-1 px-2 py-0.5 text-xs rounded bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300">
                                    <Clock className="w-3 h-3"/>
                                    Binnen tijdslot
                                </span>
                            )}
                        </div>
                        {scene.description &&
                            <p className="text-sm text-muted-foreground truncate">{scene.description}</p>}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        <div className="text-xs text-muted-foreground text-right">{deviceCount} apparaten</div>
                        <div className="text-xs text-muted-foreground text-right">{displayTimeRange ?? "—"}</div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {scene.active ? (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDeactivate(Number(scene.id), !!scene.isGlobal)}
                            disabled={deactivating}
                        >
                            <Pause className="w-4 h-4 mr-2"/>
                            {deactivating ? "Bezig..." : "Deactiveren"}
                        </Button>
                    ) : (
                        <Button
                            size="sm"
                            onClick={() => onActivate(Number(scene.id), !!scene.isGlobal)}
                            disabled={activating}
                        >
                            <Play className="w-4 h-4 mr-2"/>
                            {activating ? "Bezig..." : "Activeren"}
                        </Button>
                    )}

                    {canEdit && (
                        <Button variant="outline" size="sm" onClick={() => onEdit(scene)}>
                            <Edit className="w-4 h-4 mr-2"/>
                            Bewerken
                        </Button>
                    )}

                    {canEdit && (
                        <Button variant="ghost" size="sm" onClick={() => onDelete(Number(scene.id), !!scene.isGlobal)}>
                            <Trash2 className="w-4 h-4"/>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};

export default SceneCard;