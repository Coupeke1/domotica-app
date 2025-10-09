import {type SubmitHandler, useForm} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import React from "react";

export interface RoomFormValues {
    name: string;
    width: number;
    heigth: number;
    floor: number;
    x: number;
    y: number;
    description: string;
    isActive: boolean;
    type: 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'office' | 'other';
}

export function RoomFormDialog({
                                    initialData,
                                    onSubmit,
                                    isLoading,
                                }: {
    initialData?: RoomFormValues;
    onSubmit: (data: RoomFormValues) => void;
    isLoading?: boolean;
}) {
    const {register, handleSubmit, reset, formState: {errors}} = useForm<RoomFormValues>({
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

    const handleFormSubmit: SubmitHandler<RoomFormValues> = (data) => {
        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div>
                <Label htmlFor="naam">Naam *</Label>
                <Input id="naam" {...register("name", {required: "Naam is verplicht"})} />
                {errors.name && <p className="text-red-500">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div>
                    <Label htmlFor="breedte" className='mt-1'>Breedte</Label>
                    <Input type="number" id="breedte" {...register("width", {valueAsNumber: true})} />
                </div>
                <div>
                    <Label htmlFor="hoogte" className='mt-1'>Hoogte</Label>
                    <Input type="number" id="hoogte" {...register("heigth", {valueAsNumber: true})} />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div>
                    <Label htmlFor="positieX" className='mt-1'>Positie X</Label>
                    <Input type="number" id="positieX" {...register("x", {valueAsNumber: true})} />
                </div>
                <div>
                    <Label htmlFor="positieY" className='mt-1'>Positie Y</Label>
                    <Input type="number" id="positieY" {...register("y", {valueAsNumber: true})} />
                </div>
            </div>

            <div>
                <Label htmlFor="omschrijving" className='mt-1'>Omschrijving</Label>
                <Input id="omschrijving" {...register("description")} />
            </div>

            <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1" disabled={isLoading}>
                    {isLoading ? "Bezig..." : "Opslaan"}
                </Button>
            </div>
        </form>
    );
}
