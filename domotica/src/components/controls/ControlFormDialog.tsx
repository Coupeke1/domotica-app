import { type SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import React from "react";
import {getDefaultValuesForType} from "@/components/controls/controlUtils.tsx";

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

export function ControlFormDialog({
                                      initialData,
                                      onSubmit,
                                      isLoading,
                                  }: {
    initialData?: ControlFormValues;
    onSubmit: (data: ControlFormValues) => void;
    isLoading?: boolean;
}) {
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
        formState: { errors },
    } = useForm<ControlFormValues>({
        defaultValues,
    });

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
        onSubmit(data);
    };

    const selectedType = watch("type");

    const isBooleanType = selectedType === "doorlock";
    const isNumericType =
        selectedType === "heating" ||
        selectedType === "audio" ||
        selectedType === "light";

    const numericProps = {
        light: { min: 0, max: 100, step: 1 },
        heating: { min: 15, max: 30, step: 0.5 },
        audio: { min: 0, max: 100, step: 1 },
    };

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            {/* Naam */}
            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="name">Naam *</Label>
                <Input
                    id="name"
                    {...register("name", { required: "Naam is verplicht" })}
                />
                {errors.name && (
                    <p className="text-red-500">{errors.name.message}</p>
                )}
            </div>

            {/* Type */}
            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="type">Type *</Label>
                <Select
                    onValueChange={(value) =>
                        setValue("type", value as ControlFormValues["type"])
                    }
                    value={selectedType}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Selecteer type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="light">Licht</SelectItem>
                        <SelectItem value="heating">Verwarming</SelectItem>
                        <SelectItem value="audio">Audio</SelectItem>
                        <SelectItem value="doorlock">Deurslot</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Dynamische waarden */}
            {isBooleanType && (
                <>
                    <div className="grid w-full max-w-lg items-center gap-1">
                        <Label>Standaardwaarde</Label>
                        <Select
                            onValueChange={(v) => setValue("defaultValue", v === "true")}
                            value={String(watch("defaultValue"))}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Kies standaardwaarde" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="true">Open</SelectItem>
                                <SelectItem value="false">Dicht</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid w-full max-w-lg items-center gap-1">
                        <Label>Huidige waarde</Label>
                        <Select
                            onValueChange={(v) => setValue("value", v === "true")}
                            value={String(watch("value"))}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Kies waarde" />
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
                            {...register("defaultValue", { valueAsNumber: true })}
                        />
                    </div>

                    <div className="grid w-full max-w-lg items-center gap-1">
                        <Label>Huidige waarde</Label>
                        <Input
                            type="number"
                            step={numericProps[selectedType].step}
                            min={numericProps[selectedType].min}
                            max={numericProps[selectedType].max}
                            {...register("value", { valueAsNumber: true })}
                        />
                    </div>
                </>
            )}

            {/* UPC + Positie + Beschrijving */}
            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="upcCode">UPC Code</Label>
                <Input id="upcCode" {...register("upcCode")} />
            </div>

            <div className="grid grid-cols-3 gap-2">
                <div className="grid items-center gap-1">
                    <Label htmlFor="room">Kamer ID</Label>
                    <Input
                        type="number"
                        id="room"
                        {...register("room", { valueAsNumber: true })}
                    />
                </div>
                <div className="grid items-center gap-1">
                    <Label htmlFor="x">Positie X</Label>
                    <Input
                        type="number"
                        id="x"
                        {...register("x", { valueAsNumber: true })}
                    />
                </div>
                <div className="grid items-center gap-1">
                    <Label htmlFor="y">Positie Y</Label>
                    <Input
                        type="number"
                        id="y"
                        {...register("y", { valueAsNumber: true })}
                    />
                </div>
            </div>

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="description">Omschrijving</Label>
                <Input id="description" {...register("description")} />
            </div>

            <div className="flex gap-1 pt-4">
                <Button type="submit" className="flex-1" disabled={isLoading}>
                    {isLoading ? "Bezig..." : "Opslaan"}
                </Button>
            </div>
        </form>
    );
}
