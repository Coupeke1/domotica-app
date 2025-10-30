import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import React from "react";

const clampIntPercent = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

interface PositionInputsProps {
    register: any;
    setValue: any;
}

export function PositionInputs({register, setValue}: PositionInputsProps) {
    const onBlurClamp = (field: "x" | "y") => (e: React.FocusEvent<HTMLInputElement>) => {
        const val = Number(e.currentTarget.value);
        setValue(field, clampIntPercent(val), {shouldDirty: true});
    };

    return (
        <div className="grid grid-cols-3 gap-2">
            <div className="grid items-center gap-1">
                <Label htmlFor="room">Kamer ID</Label>
                <Input type="number" id="room" {...register("room", {valueAsNumber: true})} />
            </div>
            <div className="grid items-center gap-1">
                <Label htmlFor="x">Positie X</Label>
                <Input
                    type="number"
                    id="x"
                    {...register("x", {valueAsNumber: true})}
                    min={0}
                    max={100}
                    step={1}
                    onBlur={onBlurClamp("x")}
                />
            </div>
            <div className="grid items-center gap-1">
                <Label htmlFor="y">Positie Y</Label>
                <Input
                    type="number"
                    id="y"
                    {...register("y", {valueAsNumber: true})}
                    min={0}
                    max={100}
                    step={1}
                    onBlur={onBlurClamp("y")}
                />
            </div>
        </div>
    );
}