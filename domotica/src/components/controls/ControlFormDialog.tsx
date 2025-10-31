import {type SubmitHandler, useForm} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import React from "react";
import {getDefaultValuesForType, snapDoorToWall} from "@/components/controls/controlUtils.tsx";
import {useControls} from "@/hooks/controls/useControls.ts";
import {ValueInputs} from "./ValueInputs";
import {DoorlockSnapSection, type SnapResult} from "./DoorlockSnapSection";
import {PositionInputs} from "./PositionInputs";
import type {ControlFormValues} from "@/types";
import {clampIntPercent, mapFormValuesToControlValue} from "@/helpers/controlChartUtils.ts";

interface ControlFormDialogProps {
    initialData?: ControlFormValues;
    onSubmit: (data: ControlFormValues & { defaultValue: unknown; value: unknown }) => void;
    isLoading?: boolean;
}

export function ControlFormDialog({initialData, onSubmit, isLoading}: ControlFormDialogProps) {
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

    React.useEffect(() => {
        if (selectedType === "doorlock" && !initialData) {
            const x = Number(watchedX ?? 50);
            const y = Number(watchedY ?? 50);
            const snapped = snapDoorToWall(x, y);
            setValue("x", snapped.x, {shouldDirty: true, shouldTouch: true});
            setValue("y", snapped.y, {shouldDirty: true, shouldTouch: true});
        }
    }, [selectedType, initialData, watchedX, watchedY, setValue]);

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            {/* Basic Fields */}
            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="name">Naam *</Label>
                <Input id="name" {...register("name", {required: "Naam is verplicht"})} />
                {errors.name && <p className="text-red-500">{errors.name.message}</p>}
            </div>

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="type">Type *</Label>
                <Select
                    onValueChange={(value) => setValue("type", value as ControlFormValues["type"])}
                    value={selectedType}
                >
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
                <DoorlockSnapSection
                    watchedX={watchedX}
                    watchedY={watchedY}
                    setValue={setValue}
                    currentSnap={currentSnap as SnapResult | null}
                />
            )}

            <ValueInputs
                selectedType={selectedType}
                register={register}
                watch={watch}
                setValue={setValue}
            />

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="upcCode">UPC Code</Label>
                <Input id="upcCode" {...register("upcCode", {required: "UPC Code is verplicht"})} />
            </div>

            <PositionInputs register={register} setValue={setValue}/>

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="description">Omschrijving</Label>
                <Input id="description" {...register("description")} />
            </div>

            {hasDoorlockInRoom && (
                <p className="text-sm text-red-500">
                    Er is al een deurslot in deze kamer — je kunt maar één deurslot per kamer aanmaken.
                </p>
            )}

            <div className="flex gap-1 pt-4">
                <Button type="submit" className="flex-1" disabled={isLoading || hasDoorlockInRoom}>
                    {isLoading ? "Bezig..." : "Opslaan"}
                </Button>
            </div>
        </form>
    );
}