import {Controller, type UseFormReturn} from "react-hook-form"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {RoomComboboxPopover} from "@/components/rooms/RoomPopOver"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Separator} from "@/components/ui/separator"
import {Maximize2, Move} from "lucide-react"
import type {Floor} from "@/types/building.ts"
import {CANVAS_HEIGHT, CANVAS_WIDTH} from "./constants"
import type {RoomFormValues} from "@/components/rooms/roomTypes.ts";

interface RoomFormFieldsProps {
    form: UseFormReturn<RoomFormValues>
    floors: Floor[]
    isLoading?: boolean
    onSubmit: (data: RoomFormValues) => void
}

export function RoomFormFields({form, floors, isLoading, onSubmit}: RoomFormFieldsProps) {
    const {register, handleSubmit, control, formState: {errors}} = form

    return (
        <div className="overflow-y-auto pr-4 max-h-[70vh]">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-4">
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
    )
}