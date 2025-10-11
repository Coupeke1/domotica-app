import {type SubmitHandler, useForm} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import React from "react";

export interface FloorFormValues {
    name: string;
    width: number;
    height: number;
    x: number;
    y: number;
    description: string;
}

export function FloorFormDialog({
                                    initialData,
                                    onSubmit,
                                    isLoading,
                                }: {
    initialData?: FloorFormValues;
    onSubmit: (data: FloorFormValues) => void;
    isLoading?: boolean;
}) {
    const {register, handleSubmit, reset, formState: {errors}} = useForm<FloorFormValues>({
        defaultValues: initialData || {
            name: "",
            width: 800,
            heigth: 600,
            x: 0,
            y: 0,
            description: "",
        },
    });


    React.useEffect(() => {
        reset(initialData || {});
    }, [initialData, reset]);

    const handleFormSubmit: SubmitHandler<FloorFormValues> = (data) => {
        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="naam">Naam *</Label>
                <Input id="naam" {...register("name", {required: "Naam is verplicht"})} />
                {errors.name && <p className="text-red-500">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-1">
                <div className="grid w-full max-w-sm items-center gap-1">
                    <Label htmlFor="breedte" className='mt-1'>Breedte</Label>
                    <Input type="number" id="breedte" {...register("width", {valueAsNumber: true})} />
                </div>
                <div className="grid w-full max-w-sm items-center gap-1">
                    <Label htmlFor="hoogte" className='mt-1'>Hoogte</Label>
                    <Input type="number" id="hoogte" {...register("heigth", {valueAsNumber: true})} />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-1">
                <div className="grid w-full max-w-sm items-center gap-1">
                    <Label htmlFor="positieX" className='mt-1'>Positie X</Label>
                    <Input type="number" id="positieX" {...register("x", {valueAsNumber: true})} />
                </div>
                <div className="grid w-full max-w-sm items-center gap-1">
                    <Label htmlFor="positieY" className='mt-1'>Positie Y</Label>
                    <Input type="number" id="positieY" {...register("y", {valueAsNumber: true})} />
                </div>
            </div>

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="description" className='mt-1'>Omschrijving</Label>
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
