"use client"

import React from "react"
import {Controller, type SubmitHandler, useForm} from "react-hook-form"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {RoomComboboxPopover, type RoomType} from "@/components/rooms/RoomPopOver"

export interface RoomFormValues {
    name: string
    width: number
    heigth: number
    floor: number
    x: number
    y: number
    description: string
    type: RoomType
}

export function RoomFormDialog({
                                   initialData,
                                   onSubmit,
                                   isLoading,
                               }: {
    initialData?: RoomFormValues
    onSubmit: (data: RoomFormValues) => void
    isLoading?: boolean
}) {
    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: {errors},
    } = useForm<RoomFormValues>({
        defaultValues: initialData || {
            name: "",
            width: 800,
            heigth: 600,
            floor: 0,
            x: 0,
            y: 0,
            description: "",
            type: "other",
        },
    })

    React.useEffect(() => {
        reset(initialData || {})
    }, [initialData, reset])

    const handleFormSubmit: SubmitHandler<RoomFormValues> = (data) => {
        onSubmit(data)
    }

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
                {/* Naam */}
                <div className="grid w-full max-w-sm items-center gap-2">
                    <Label htmlFor="naam">Naam *</Label>
                    <Input
                        id="naam"
                        {...register("name", {required: "Naam is verplicht"})}
                    />
                    {errors.name && (
                        <p className="text-red-500 text-sm">{errors.name.message}</p>
                    )}
                </div>

                {/* Type */}
                <Controller
                    name="type"
                    control={control}
                    render={({field}) => (
                        <RoomComboboxPopover value={field.value} onChange={field.onChange}/>
                    )}
                />

                {/* Breedte & Hoogte */}
                <div className="grid w-full max-w-sm items-center gap-2">
                    <Label htmlFor="breedte">Breedte</Label>
                    <Input
                        type="number"
                        id="breedte"
                        {...register("width", {valueAsNumber: true})}
                    />
                </div>
                <div className="grid w-full max-w-sm items-center gap-2">
                    <Label htmlFor="hoogte">Hoogte</Label>
                    <Input
                        type="number"
                        id="hoogte"
                        {...register("heigth", {valueAsNumber: true})}
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
                {/* Positie X & Y */}
                <div className="grid w-full max-w-sm items-center gap-2">
                    <Label htmlFor="positieX">Positie X</Label>
                    <Input
                        type="number"
                        id="positieX"
                        {...register("x", {valueAsNumber: true})}
                    />
                </div>
                <div className="grid w-full max-w-sm items-center gap-2">
                    <Label htmlFor="positieY">Positie Y</Label>
                    <Input
                        type="number"
                        id="positieY"
                        {...register("y", {valueAsNumber: true})}
                    />
                </div>
            </div>

            {/* Omschrijving */}
            <div className="grid w-full items-center gap-2">
                <Label htmlFor="omschrijving">Omschrijving</Label>
                <Input id="omschrijving" {...register("description")} />
            </div>

            {/* Submitknop */}
            <div className="flex gap-2 pt-2">
                <Button type="submit" className="flex-1" disabled={isLoading}>
                    {isLoading ? "Bezig..." : "Opslaan"}
                </Button>
            </div>
        </form>
    )
}
