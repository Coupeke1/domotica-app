import React from "react";
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Badge} from "@/components/ui/badge";
import {Edit2, Home, Play, Trash2} from "lucide-react";
import type {GlobalScene, UserScene} from "@/types";
import {confirmDelete} from "@/components/ConfirmDelete.tsx";

export interface SceneCardProps {
    scene: UserScene | GlobalScene;
    currentUserName?: string | null;
    isAdmin?: boolean;
    activating?: boolean;
    onEdit: (scene: UserScene | GlobalScene) => void;
    onDelete: (id: number, isGlobal?: boolean) => void;
    onActivate: (id: number, isGlobal?: boolean) => void;
}

export const SceneCard: React.FC<SceneCardProps> = ({
                                                        scene,
                                                        currentUserName,
                                                        isAdmin,
                                                        activating = false,
                                                        onEdit,
                                                        onDelete,
                                                        onActivate,
                                                    }) => {
    const Icon = (scene as any).icon ?? Home;
    const idNum = Number((scene as any).id);
    const isActive = !!(scene as any).active;
    const isGlobal = ((scene as any).isGlobal || (scene as any).owner === "System");

    const canManage = (scene as any).owner === currentUserName || !!isAdmin;

    const handleDeleteClick = () => {
        confirmDelete(`Weet je zeker dat je scène "${(scene as any).name}" wilt verwijderen?`, () => {
            onDelete(idNum, isGlobal);
        });
    };

    return (
        <Card className={`transition-all ${isActive ? "ring-2 ring-blue-500" : ""}`}>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${isActive ? "bg-blue-100 text-blue-600" : "bg-gray-100"}`}>
                            {/* Icon is a React component */}
                            <Icon className="w-5 h-5"/>
                        </div>
                        <div>
                            <CardTitle className="text-lg">{(scene as any).name}</CardTitle>
                            <CardDescription>{(scene as any).description}</CardDescription>
                        </div>
                    </div>

                    <div className="flex gap-1 items-start">
                        {isActive && <Badge variant="default" className="text-xs">Actief</Badge>}
                        {isGlobal && <Badge variant="outline" className="text-xs">Globaal</Badge>}
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-muted-foreground">Ruimten</p>
                            <p>{((scene as any).rooms ?? []).length ? ((scene as any).rooms ?? []).join(", ") : "—"}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Apparaten</p>
                            <p>{((scene as any).devices ?? 0)} apparaten</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground">Eigenaar</p>
                            <p>{(scene as any).owner ?? "—"}</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            onClick={() => onActivate(idNum, isGlobal)}
                            disabled={isActive || activating}
                            className="flex-1"
                            variant={isActive ? "secondary" : "default"}
                        >
                            <Play className="w-4 h-4 mr-2"/>
                            {activating ? "Activeren..." : isActive ? "Actief" : "Activeren"}
                        </Button>

                        {canManage && (
                            <div className="flex gap-1">
                                <Button variant="outline" size="sm" onClick={() => onEdit(scene)}>
                                    <Edit2 className="w-4 h-4"/>
                                </Button>

                                <Button variant="outline" size="sm" onClick={handleDeleteClick}>
                                    <Trash2 className="w-4 h-4"/>
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default SceneCard;
