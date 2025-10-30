import {Label} from "@/components/ui/label";
import {Button} from "@/components/ui/button";
import {Lock} from "lucide-react";
import React from "react";

const clampIntPercent = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

const snapDoorToWall = (xPercent: number, yPercent: number) => {
    const leftDist = xPercent;
    const rightDist = 100 - xPercent;
    const topDist = yPercent;
    const bottomDist = 100 - yPercent;

    const min = Math.min(leftDist, rightDist, topDist, bottomDist);
    if (min === leftDist) return {wall: "links" as const, x: 0, y: clampIntPercent(yPercent)};
    if (min === rightDist) return {wall: "rechts" as const, x: 100, y: clampIntPercent(yPercent)};
    if (min === topDist) return {wall: "boven" as const, x: clampIntPercent(xPercent), y: 0};
    return {wall: "onder" as const, x: clampIntPercent(xPercent), y: 100};
};

export type SnapResult = ReturnType<typeof snapDoorToWall>;

interface DoorlockSnapSectionProps {
    watchedX: number;
    watchedY: number;
    setValue: any;
    currentSnap: SnapResult | null;
}

export function DoorlockSnapSection({watchedX, watchedY, setValue, currentSnap}: DoorlockSnapSectionProps) {
    const handleResnap = React.useCallback(() => {
        const x = Number(watchedX ?? 50);
        const y = Number(watchedY ?? 50);
        const snapped = snapDoorToWall(x, y);
        setValue("x", snapped.x, {shouldDirty: true, shouldTouch: true});
        setValue("y", snapped.y, {shouldDirty: true, shouldTouch: true});
    }, [watchedX, watchedY, setValue]);

    return (
        <div className="flex items-center justify-between gap-2">
            <div>
                <Label>Snapped wall</Label>
                <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4"/>
                    {currentSnap ? (
                        <span className="inline-block px-2 py-1 rounded bg-muted text-muted-foreground">
                            {currentSnap.wall.toUpperCase()}
                        </span>
                    ) : (
                        <span className="text-muted-foreground">—</span>
                    )}
                </div>
            </div>

            <div className="pt-4 flex items-center gap-2">
                <Button type="button" onClick={handleResnap} variant="outline">
                    Resnap to nearest wall
                </Button>
            </div>
        </div>
    );
}