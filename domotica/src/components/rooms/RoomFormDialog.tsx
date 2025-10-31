import React from "react"
import {Controller, type SubmitHandler, useForm} from "react-hook-form"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {RoomComboboxPopover, type RoomType} from "@/components/rooms/RoomPopOver"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Separator} from "@/components/ui/separator"
import type {Floor, Room} from "@/types/building.ts"
import {Maximize2, Move} from "lucide-react"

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

interface RoomFormDialogProps {
    initialData?: RoomFormValues
    onSubmit: (data: RoomFormValues) => void
    isLoading?: boolean
    existingRooms?: Room[]
    floors?: Floor[]
}

export const CANVAS_WIDTH = 1920
export const CANVAS_HEIGHT = 1080

export function RoomFormDialog({
                                   initialData,
                                   onSubmit,
                                   isLoading,
                                   existingRooms = [],
                                   floors = [],
                               }: RoomFormDialogProps) {

    const defaultFloor = floors.find(f => f.id === 1) || floors[0];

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
            width: 800,
            heigth: 600,
            floor: defaultFloor?.id || 1,
            x: 100,
            y: 100,
            description: "",
            type: "other",
        },
    })

    React.useEffect(() => {
        if (initialData) {
            reset({
                name: initialData.name,
                width: Math.round((initialData.width / 100) * CANVAS_WIDTH),
                heigth: Math.round((initialData.heigth / 100) * CANVAS_HEIGHT),
                floor: initialData.floor,
                x: Math.round((initialData.x / 100) * CANVAS_WIDTH),
                y: Math.round((initialData.y / 100) * CANVAS_HEIGHT),
                description: initialData.description,
                type: initialData.type,
            });
        } else {
            reset({
                name: "",
                width: 800,
                heigth: 600,
                floor: defaultFloor?.id || 1,
                x: 100,
                y: 100,
                description: "",
                type: "other",
            });
        }
    }, [initialData, reset, defaultFloor]);

    const handleFormSubmit: SubmitHandler<RoomFormValues> = (data) => {
        onSubmit(data)
    }

    const watchedValues = watch()

    const toPercent = (value: number, max: number) => (value / max) * 100
    const xPercent = toPercent(watchedValues.x, CANVAS_WIDTH)
    const yPercent = toPercent(watchedValues.y, CANVAS_HEIGHT)
    const widthPercent = toPercent(watchedValues.width, CANVAS_WIDTH)
    const heightPercent = toPercent(watchedValues.heigth, CANVAS_HEIGHT)

    const roomsOnCurrentFloor = existingRooms
        .filter(room => room.floor === watchedValues.floor && room.id !== (initialData as any)?.id)
        .map(room => ({
            ...room,
            xPercent: room.x,
            yPercent: room.y,
            widthPercent: room.width,
            heightPercent: room.height
        }))

    const currentFloor = floors.find(f => f.id === watchedValues.floor)

    // Get room color based on type
    const getRoomColor = (type: RoomType, isPreview: boolean = false, isCurrent: boolean = false) => {
        if (isCurrent) {
            switch (type) {
                case 'living':
                    return 'bg-blue-500/40 border-blue-600 border-2 shadow-lg shadow-blue-500/20'
                case 'bedroom':
                    return 'bg-purple-500/40 border-purple-600 border-2 shadow-lg shadow-purple-500/20'
                case 'kitchen':
                    return 'bg-orange-500/40 border-orange-600 border-2 shadow-lg shadow-orange-500/20'
                case 'bathroom':
                    return 'bg-cyan-500/40 border-cyan-600 border-2 shadow-lg shadow-cyan-500/20'
                case 'office':
                    return 'bg-green-500/40 border-green-600 border-2 shadow-lg shadow-green-500/20'
                default:
                    return 'bg-gray-500/40 border-gray-600 border-2 shadow-lg shadow-gray-500/20'
            }
        }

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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-h-[70vh]">
            {/* Left side: Preview */}
            <div className="flex flex-col space-y-4">
                <div
                    className="border rounded-xl p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-inner">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-semibold">
                            Visuele Preview
                        </h3>
                        <div className="text-sm text-muted-foreground bg-background/60 px-3 py-1 rounded-full">
                            {currentFloor?.name || `Verdieping ${watchedValues.floor}`}
                        </div>
                    </div>

                    <div
                        className="relative w-full h-[400px] bg-white dark:bg-gray-950 rounded-lg border-2 border-dashed border-border overflow-hidden shadow-inner">
                        {/* Existing rooms */}
                        {roomsOnCurrentFloor.map(room => (
                            <div
                                key={room.id}
                                className={`absolute border-2 rounded transition-all ${getRoomColor(room.type, true)}`}
                                style={{
                                    left: `${room.xPercent}%`,
                                    top: `${room.yPercent}%`,
                                    width: `${room.widthPercent}%`,
                                    height: `${room.heightPercent}%`,
                                }}
                            >
                                <div className="relative w-full h-full">
                                    <div className="absolute top-1 left-1">
                                        <p className="text-xs font-medium bg-background/80 px-1.5 py-0.5 rounded opacity-60">
                                            {room.name}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Current room preview */}
                        <div
                            className={`absolute rounded transition-all duration-300 ${getRoomColor(watchedValues.type, false, true)}`}
                            style={{
                                left: `${xPercent}%`,
                                top: `${yPercent}%`,
                                width: `${widthPercent}%`,
                                height: `${heightPercent}%`,
                            }}
                        >
                            <div className="relative w-full h-full">
                                <div className="absolute top-1 left-1">
                                    <p className="text-xs font-bold bg-background/95 px-2 py-1 rounded shadow-sm">
                                        {watchedValues.name || "Nieuwe Ruimte"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-4 text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Move className="w-3 h-3"/>
                            ({watchedValues.x}, {watchedValues.y})
                        </span>
                            <span className="flex items-center gap-1">
                            <Maximize2 className="w-3 h-3"/>
                                {watchedValues.width} × {watchedValues.heigth}
                        </span>
                        </div>
                        <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        {roomsOnCurrentFloor.length} bestaand{roomsOnCurrentFloor.length !== 1 ? 'e' : ''}
                    </span>
                    </div>
                </div>
            </div>

            {/* Right side: Form */}
            <div className="overflow-y-auto pr-4 max-h-[70vh]">
                <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 pb-4">
                    {/* Basic Info Section */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                            Basis Informatie
                        </h4>

                        <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="naam" className="text-sm font-medium">
                                    Naam <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="naam"
                                    placeholder="bijv. Woonkamer"
                                    className="h-11"
                                    {...register("name", {required: "Naam is verplicht"})}
                                />
                                {errors.name && (
                                    <p className="text-red-500 text-xs flex items-center gap-1">
                                        ⚠️ {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="verdieping" className="text-sm font-medium">
                                    Verdieping <span className="text-red-500">*</span>
                                </Label>
                                <Controller
                                    name="floor"
                                    control={control}
                                    rules={{required: "Verdieping is verplicht"}}
                                    render={({field}) => (
                                        <Select
                                            value={field.value?.toString()}
                                            onValueChange={(value) => field.onChange(parseInt(value))}
                                        >
                                            <SelectTrigger id="verdieping" className="h-11">
                                                <SelectValue placeholder="Selecteer verdieping"/>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {floors.map((floor) => (
                                                    <SelectItem key={floor.id} value={floor.id.toString()}>
                                                        {floor.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                                {errors.floor && (
                                    <p className="text-red-500 text-xs flex items-center gap-1">
                                        ⚠️ {errors.floor.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <Controller
                            name="type"
                            control={control}
                            render={({field}) => (
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">Type Kamer</Label>
                                    <RoomComboboxPopover value={field.value} onChange={field.onChange}/>
                                </div>
                            )}
                        />
                    </div>

                    <Separator/>

                    {/* Dimensions Section */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                            <Maximize2 className="w-4 h-4"/>
                            Afmetingen
                        </h4>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="breedte" className="text-sm font-medium">Breedte (px)</Label>
                                <Input
                                    type="number"
                                    id="breedte"
                                    min={50}
                                    max={CANVAS_WIDTH}
                                    placeholder="800"
                                    className="h-11"
                                    {...register("width", {
                                        valueAsNumber: true,
                                        min: 50,
                                        max: CANVAS_WIDTH
                                    })}
                                />
                                {errors.width && (
                                    <p className="text-red-500 text-xs">Tussen 50 en {CANVAS_WIDTH}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="hoogte" className="text-sm font-medium">Hoogte (px)</Label>
                                <Input
                                    type="number"
                                    id="hoogte"
                                    min={50}
                                    max={CANVAS_HEIGHT}
                                    placeholder="600"
                                    className="h-11"
                                    {...register("heigth", {
                                        valueAsNumber: true,
                                        min: 50,
                                        max: CANVAS_HEIGHT
                                    })}
                                />
                                {errors.heigth && (
                                    <p className="text-red-500 text-xs">Tussen 50 en {CANVAS_HEIGHT}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <Separator/>

                    {/* Position Section */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                            <Move className="w-4 h-4"/>
                            Positie
                        </h4>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="positieX" className="text-sm font-medium">X-positie (px)</Label>
                                <Input
                                    type="number"
                                    id="positieX"
                                    min={0}
                                    max={CANVAS_WIDTH}
                                    placeholder="100"
                                    className="h-11"
                                    {...register("x", {
                                        valueAsNumber: true,
                                        min: 0,
                                        max: CANVAS_WIDTH
                                    })}
                                />
                                {errors.x && (
                                    <p className="text-red-500 text-xs">Tussen 0 en {CANVAS_WIDTH}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="positieY" className="text-sm font-medium">Y-positie (px)</Label>
                                <Input
                                    type="number"
                                    id="positieY"
                                    min={0}
                                    max={CANVAS_HEIGHT}
                                    placeholder="100"
                                    className="h-11"
                                    {...register("y", {
                                        valueAsNumber: true,
                                        min: 0,
                                        max: CANVAS_HEIGHT
                                    })}
                                />
                                {errors.y && (
                                    <p className="text-red-500 text-xs">Tussen 0 en {CANVAS_HEIGHT}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <Separator/>

                    {/* Description Section */}
                    <div className="space-y-2">
                        <Label htmlFor="omschrijving" className="text-sm font-medium">
                            Omschrijving <span className="text-muted-foreground text-xs">(optioneel)</span>
                        </Label>
                        <Input
                            id="omschrijving"
                            placeholder="Extra informatie over deze ruimte..."
                            className="h-11"
                            {...register("description")}
                        />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                        <Button
                            type="submit"
                            className="w-full h-12 text-base font-semibold"
                            disabled={isLoading}
                        >
                            {isLoading ? "Bezig met opslaan..." : "💾 Ruimte opslaan"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}