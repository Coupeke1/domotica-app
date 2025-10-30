import {type SubmitHandler, useForm} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import React from "react";
import {getDefaultValuesForType} from "@/components/controls/controlUtils.tsx";
import {useControls} from "@/hooks/controls/useControls.ts";
import {Lock} from "lucide-react";

export interface ControlFormValues {
    name: string;
    type: "light" | "heating" | "audio" | "doorlock";
    upcCode: string;
    room: number;
    x: number;
    y: number;
    description?: string;
    defaultValue: boolean | number;
    value: boolean | number;
}

const clampIntPercent = (n: number) => {
    const v = Math.round(Number(n) || 0);
    return Math.max(0, Math.min(100, v));
};

const snapDoorToWall = (xPercent: number, yPercent: number) => {
    const leftDist = xPercent;
    const rightDist = 100 - xPercent;
    const topDist = yPercent;
    const bottomDist = 100 - yPercent;

    const min = Math.min(leftDist, rightDist, topDist, bottomDist);
    if (min === leftDist) {
        return {wall: "links" as const, x: 0, y: clampIntPercent(yPercent)};
    } else if (min === rightDist) {
        return {wall: "rechts" as const, x: 100, y: clampIntPercent(yPercent)};
    } else if (min === topDist) {
        return {wall: "boven" as const, x: clampIntPercent(xPercent), y: 0};
    } else {
        return {wall: "onder" as const, x: clampIntPercent(xPercent), y: 100};
    }
};

function mapFormValuesToControlValue(
    form: ControlFormValues
): { defaultValueObj: unknown; valueObj: unknown } {
    const {type, defaultValue, value} = form;

    switch (type) {
        case "light": {
            const defBrightness = Number(defaultValue || 0);
            const valBrightness = Number(value || 0);
            const defaultValueObj = {
                on_off: defBrightness > 0,
                brightness: clampIntPercent(defBrightness),
            };
            const valueObj = {
                on_off: valBrightness > 0,
                brightness: clampIntPercent(valBrightness),
            };
            return {defaultValueObj, valueObj};
        }

        case "heating": {
            const defTemp = Number(defaultValue || 0);
            const valTemp = Number(value || 0);
            return {
                defaultValueObj: {temperature: defTemp},
                valueObj: {temperature: valTemp},
            };
        }

        case "audio": {
            const defVol = Number(defaultValue || 0);
            const valVol = Number(value || 0);
            // playlist is not in the form — preserve empty string (or extend form if needed)
            return {
                defaultValueObj: {volume: defVol, playlist: ""},
                valueObj: {volume: valVol, playlist: ""},
            };
        }

        case "doorlock": {
            const defOpen = Boolean(defaultValue);
            const valOpen = Boolean(value);
            return {
                defaultValueObj: {locked: !defOpen},
                valueObj: {locked: !valOpen},
            };
        }

        default:
            return {defaultValueObj: form.defaultValue, valueObj: form.value};
    }
}

export function ControlFormDialog({
                                      initialData,
                                      onSubmit,
                                      isLoading,
                                  }: {
    initialData?: ControlFormValues;
    onSubmit: (data: ControlFormValues & { defaultValue: unknown; value: unknown }) => void;
    isLoading?: boolean;
}) {
    const {data: controls = []} = useControls();

    const defaultValues: ControlFormValues = {
        name: "",
        type: "light",
        upcCode: "",
        room: 0,
        x: 0,
        y: 0,
        description: "",
        ...getDefaultValuesForType(initialData?.type || "light"),
        ...initialData,
    };

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: {errors},
    } = useForm<ControlFormValues>({defaultValues});

    React.useEffect(() => {
        if (initialData) {
            reset({
                ...defaultValues,
                defaultValue: initialData.defaultValue ?? defaultValues.defaultValue,
                value: initialData.value ?? defaultValues.value,
            });
        }
    }, [initialData, reset]);

    const handleFormSubmit: SubmitHandler<ControlFormValues> = (data) => {

        data.x = clampIntPercent(Number(data.x));
        data.y = clampIntPercent(Number(data.y));

        const {defaultValueObj, valueObj} = mapFormValuesToControlValue(data);

        onSubmit({
            ...data,
            defaultValue: defaultValueObj,
            value: valueObj,
        } as any);
    };

    const selectedType = watch("type");
    const watchedRoom = watch("room");
    const watchedX = watch("x");
    const watchedY = watch("y");

    const isBooleanType = selectedType === "doorlock";
    const isNumericType = selectedType === "heating" || selectedType === "audio" || selectedType === "light";

    const numericProps = {
        light: {min: 0, max: 100, step: 1},
        heating: {min: 15, max: 30, step: 0.5},
        audio: {min: 0, max: 100, step: 1},
    };

    const hasDoorlockInRoom = React.useMemo(() => {
        if (selectedType !== "doorlock") return false;
        if (typeof watchedRoom !== "number") return false;
        if (!initialData) {
            return controls.some((c) => c.room === watchedRoom && c.type === "doorlock");
        }
        return false;
    }, [controls, watchedRoom, selectedType, initialData]);

    const currentSnap = React.useMemo(() => {
        if (selectedType !== "doorlock") return null;
        const x = typeof watchedX === "number" ? watchedX : Number(watchedX || 0);
        const y = typeof watchedY === "number" ? watchedY : Number(watchedY || 0);
        return snapDoorToWall(x, y);
    }, [selectedType, watchedX, watchedY]);

    const handleResnap = React.useCallback(() => {
        const x = Number(watchedX ?? 50);
        const y = Number(watchedY ?? 50);
        const snapped = snapDoorToWall(x, y);
        setValue("x", snapped.x, {shouldDirty: true, shouldTouch: true});
        setValue("y", snapped.y, {shouldDirty: true, shouldTouch: true});
    }, [watchedX, watchedY, setValue]);

    React.useEffect(() => {
        if (selectedType === "doorlock" && !initialData) {
            handleResnap();
        }
    }, [selectedType, initialData, handleResnap]);

    const onBlurClamp = (field: "x" | "y") => (e: React.FocusEvent<HTMLInputElement>) => {
        const val = Number(e.currentTarget.value);
        setValue(field, clampIntPercent(val), {shouldDirty: true});
    };

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="name">Naam *</Label>
                <Input id="name" {...register("name", {required: "Naam is verplicht"})} />
                {errors.name && <p className="text-red-500">{errors.name.message}</p>}
            </div>

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="type">Type *</Label>
                <Select onValueChange={(value) => setValue("type", value as ControlFormValues["type"])}
                        value={selectedType}>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecteer type"/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="light">Licht</SelectItem>
                        <SelectItem value="heating">Verwarming</SelectItem>
                        <SelectItem value="audio">Audio</SelectItem>
                        <SelectItem value="doorlock">Deurslot</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {selectedType === "doorlock" && (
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
            )}

            {isBooleanType && (
                <>
                    <div className="grid w-full max-w-lg items-center gap-1">
                        <Label>Standaardwaarde</Label>
                        <Select onValueChange={(v) => setValue("defaultValue", v === "true")}
                                value={String(watch("defaultValue"))}>
                            <SelectTrigger>
                                <SelectValue placeholder="Kies standaardwaarde"/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="true">Open</SelectItem>
                                <SelectItem value="false">Dicht</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid w-full max-w-lg items-center gap-1">
                        <Label>Huidige waarde</Label>
                        <Select onValueChange={(v) => setValue("value", v === "true")} value={String(watch("value"))}>
                            <SelectTrigger>
                                <SelectValue placeholder="Kies waarde"/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="true">Open</SelectItem>
                                <SelectItem value="false">Dicht</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </>
            )}

            {isNumericType && (
                <>
                    <div className="grid w-full max-w-lg items-center gap-1">
                        <Label>Standaardwaarde</Label>
                        <Input
                            type="number"
                            step={numericProps[selectedType].step}
                            min={numericProps[selectedType].min}
                            max={numericProps[selectedType].max}
                            {...register("defaultValue", {valueAsNumber: true})}
                        />
                    </div>

                    <div className="grid w-full max-w-lg items-center gap-1">
                        <Label>Huidige waarde</Label>
                        <Input
                            type="number"
                            step={numericProps[selectedType].step}
                            min={numericProps[selectedType].min}
                            max={numericProps[selectedType].max}
                            {...register("value", {valueAsNumber: true})}
                        />
                    </div>
                </>
            )}

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="upcCode">UPC Code</Label>
                <Input id="upcCode" {...register("upcCode", {required: "UPC Code is verplicht"})} />
            </div>

            <div className="grid grid-cols-3 gap-2">
                <div className="grid items-center gap-1">
                    <Label htmlFor="room">Kamer ID</Label>
                    <Input type="number" id="room" {...register("room", {valueAsNumber: true})} />
                </div>
                <div className="grid items-center gap-1">
                    <Label htmlFor="x">Positie X</Label>
                    <Input type="number" id="x" {...register("x", {valueAsNumber: true})} min={0} max={100} step={1}
                           onBlur={onBlurClamp("x")}/>
                </div>
                <div className="grid items-center gap-1">
                    <Label htmlFor="y">Positie Y</Label>
                    <Input type="number" id="y" {...register("y", {valueAsNumber: true})} min={0} max={100} step={1}
                           onBlur={onBlurClamp("y")}/>
                </div>
            </div>

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="description">Omschrijving</Label>
                <Input id="description" {...register("description")} />
            </div>

            {hasDoorlockInRoom && (
                <p className="text-sm text-red-500">Er is al een deurslot in deze kamer — je kunt maar één deurslot per
                    kamer aanmaken.</p>
            )}

            <div className="flex gap-1 pt-4">
                <Button type="submit" className="flex-1" disabled={isLoading || hasDoorlockInRoom}>
                    {isLoading ? "Bezig..." : "Opslaan"}
                </Button>
            </div>
        </form>
    );
}
