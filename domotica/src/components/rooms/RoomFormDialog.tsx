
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
        watch,
        formState: {errors},
    } = useForm<RoomFormValues>({
        defaultValues: initialData || {
            name: "",
            width: 30,
            heigth: 25,
            floor: 0,
            x: 10,
            y: 10,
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

    // Watch form values for live preview
    const watchedValues = watch()

    // Get room color based on type (matching RoomVisual)
    const getRoomColor = (type: RoomType, isPreview: boolean = false) => {
        if (isPreview) {
            switch (type) {
                case 'living':
                    return 'bg-blue-500/20 border-blue-500'
                case 'bedroom':
                    return 'bg-purple-500/20 border-purple-500'
                case 'kitchen':
                    return 'bg-orange-500/20 border-orange-500'
                case 'bathroom':
                    return 'bg-cyan-500/20 border-cyan-500'
                case 'office':
                    return 'bg-green-500/20 border-green-500'
                default:
                    return 'bg-gray-500/20 border-gray-500'
            }
        }
        return 'border-border bg-card'
    }

    return (
        <div className="space-y-4">
            {/* Visual Preview - matching FloorPlanVisual */}
            <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                <h3 className="text-sm font-medium mb-2">Visuele Preview</h3>
                <div className="relative w-full h-96 bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-border overflow-hidden">
                    {/* Preview room - using same styling as RoomVisual */}
                    <div
                        className={`absolute border-2 rounded transition-all duration-200 ${getRoomColor(watchedValues.type, true)}`}
                        style={{
                            left: `${watchedValues.x}%`,
                            top: `${watchedValues.y}%`,
                            width: `${watchedValues.width}%`,
                            height: `${watchedValues.heigth}%`,
                        }}
                    >
                        <div className="relative w-full h-full">
                            <div className="absolute top-1 left-1">
                                <p className="text-xs font-medium bg-background/80 px-1 rounded">
                                    {watchedValues.name || "Nieuwe Ruimte"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Positie: ({watchedValues.x}%, {watchedValues.y}%) • Grootte: {watchedValues.width}% × {watchedValues.heigth}%
                </div>
            </div>

            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-2">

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

                    <Controller
                        name="type"
                        control={control}
                        render={({field}) => (
                            <RoomComboboxPopover value={field.value} onChange={field.onChange}/>
                        )}
                    />

                    <div className="grid w-full max-w-sm items-center gap-2">
                        <Label htmlFor="breedte">Breedte (%)</Label>
                        <Input
                            type="number"
                            id="breedte"
                            min={1}
                            max={100}
                            {...register("width", {
                                valueAsNumber: true,
                                min: 1,
                                max: 100
                            })}
                        />
                        {errors.width && (
                            <p className="text-red-500 text-sm">Tussen 1 en 100</p>
                        )}
                    </div>
                    <div className="grid w-full max-w-sm items-center gap-2">
                        <Label htmlFor="hoogte">Hoogte (%)</Label>
                        <Input
                            type="number"
                            id="hoogte"
                            min={1}
                            max={100}
                            {...register("heigth", {
                                valueAsNumber: true,
                                min: 1,
                                max: 100
                            })}
                        />
                        {errors.heigth && (
                            <p className="text-red-500 text-sm">Tussen 1 en 100</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2">

                    <div className="grid w-full max-w-sm items-center gap-2">
                        <Label htmlFor="positieX">Positie X (%)</Label>
                        <Input
                            type="number"
                            id="positieX"
                            min={0}
                            max={100}
                            {...register("x", {
                                valueAsNumber: true,
                                min: 0,
                                max: 100
                            })}
                        />
                        {errors.x && (
                            <p className="text-red-500 text-sm">Tussen 0 en 100</p>
                        )}
                    </div>
                    <div className="grid w-full max-w-sm items-center gap-2">
                        <Label htmlFor="positieY">Positie Y (%)</Label>
                        <Input
                            type="number"
                            id="positieY"
                            min={0}
                            max={100}
                            {...register("y", {
                                valueAsNumber: true,
                                min: 0,
                                max: 100
                            })}
                        />
                        {errors.y && (
                            <p className="text-red-500 text-sm">Tussen 0 en 100</p>
                        )}
                    </div>
                </div>

                <div className="grid w-full items-center gap-2">
                    <Label htmlFor="omschrijving">Omschrijving</Label>
                    <Input id="omschrijving" {...register("description")} />
                </div>

                <div className="flex gap-2 pt-2">
                    <Button type="submit" className="flex-1" disabled={isLoading}>
                        {isLoading ? "Bezig..." : "Opslaan"}
                    </Button>
                </div>
            </form>
        </div>
    )
}