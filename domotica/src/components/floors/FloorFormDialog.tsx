import {type SubmitHandler, useForm} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import React from "react";

export interface FloorFormValues {
    naam: string;
    breedte: number;
    hoogte: number;
    positieX: number;
    positieY: number;
    omschrijving: string;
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
            naam: "",
            breedte: 800,
            hoogte: 600,
            positieX: 0,
            positieY: 0,
            omschrijving: "",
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
            <div>
                <Label htmlFor="naam" className='m-1' >Naam *</Label>
                <Input id="naam" {...register("naam", {required: "Naam is verplicht"})} />
                {errors.naam && <p className="text-red-500">{errors.naam.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div>
                    <Label htmlFor="breedte" className="m-1">Breedte</Label>
                    <Input type="number" id="breedte" {...register("breedte", {valueAsNumber: true})} />
                </div>
                <div>
                    <Label htmlFor="hoogte" className='m-1'>Hoogte</Label>
                    <Input type="number" id="hoogte" {...register("hoogte", {valueAsNumber: true})} />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div>
                    <Label htmlFor="positieX" className='m-1'>Positie X</Label>
                    <Input type="number" id="positieX" {...register("positieX", {valueAsNumber: true})} />
                </div>
                <div>
                    <Label htmlFor="positieY" className='m-1'>Positie Y</Label>
                    <Input type="number" id="positieY" {...register("positieY", {valueAsNumber: true})} />
                </div>
            </div>

            <div>
                <Label htmlFor="omschrijving" className='m-1'>Omschrijving</Label>
                <Input id="omschrijving" {...register("omschrijving")} />
            </div>

            <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1" disabled={isLoading}>
                    {isLoading ? "Bezig..." : "Opslaan"}
                </Button>
            </div>
        </form>
    );
}
