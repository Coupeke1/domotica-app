import {Controller} from "react-hook-form";
import {Input} from "@/components/ui/input.tsx";
import {Label} from "@/components/ui/label.tsx";
import {Checkbox} from "@/components/ui/checkbox.tsx";

interface BasicFieldsProps {
    register: any;
    errors: any;
    control: any;
    watch: any;
}

export function BasicFields({register, errors, control,watch}: BasicFieldsProps) {
    return (
        <>
            <div className="grid w-full max-w-lg gap-1">
                <Label htmlFor="name" className="text-sm font-medium">Naam *</Label>
                <Input id="name" {...register("name", {required: "Naam is verplicht"})} />
                {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
            </div>

            <div className="grid w-full max-w-lg gap-1">
                <Label htmlFor="description" className="text-sm font-medium">Omschrijving</Label>
                <Input id="description" {...register("description")} placeholder="Optioneel"/>
            </div>

            <div className="grid w-full max-w-lg gap-1">
                <Label htmlFor="image" className="text-sm font-medium">
                    Afbeelding (URL)
                </Label>
                <Input id="image" {...register("image")} placeholder="https://..." />

                {watch("image") && watch("image").trim() !== "" && (
                    <div className="mt-2">
                        <img
                            src={watch("image")}
                            alt="Voorbeeld van scène-afbeelding"
                            className="w-32 h-32 object-cover rounded-md border"
                            onError={(e) => {
                                e.currentTarget.src = "../../../../../sketches/Login_wireframe.png";
                            }}
                        />
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2 pt-1">
                <Controller
                    control={control}
                    name="isGlobal"
                    render={({field: {value, onChange}}) => (
                        <Checkbox checked={!!value} onCheckedChange={(v: any) => onChange(!!v)}/>
                    )}
                />
                <Label className="text-sm">Globale scène</Label>
            </div>

            <div className="grid w-full max-w-lg gap-1">
                <Label htmlFor="startHour" className="text-sm font-medium">Start uur (HH:MM)</Label>
                <Input
                    id="startHour"
                    type="time"
                    {...register("startHour")}
                    placeholder="07:00"
                />
                {errors.startHour && <p className="text-red-500 text-xs">{errors.startHour.message as any}</p>}
            </div>

            <div className="grid w-full max-w-lg gap-1">
                <Label htmlFor="endHour" className="text-sm font-medium">Eind uur (HH:MM)</Label>
                <Input
                    id="endHour"
                    type="time"
                    {...register("endHour")}
                    placeholder="10:00"
                />
                {errors.endHour && <p className="text-red-500 text-xs">{errors.endHour.message as any}</p>}
            </div>
        </>
    );
}