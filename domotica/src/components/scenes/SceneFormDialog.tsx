import type {SubmitHandler} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {useControls} from "@/hooks/controls/useControls.ts";
import type {GlobalScene, UserScene} from "@/types";
import {useSceneForm} from "@/components/scenes/hooks/useSceneForm.ts";
import {timePattern} from "@/components/scenes/SceneForm.ts";
import {BasicFields} from "@/components/scenes/scene-form/BasicFields.tsx";
import {ControlField} from "@/components/scenes/scene-form/ControlFields.tsx";

interface SceneFormDialogProps {
    initialData?: Partial<UserScene> | Partial<GlobalScene> | null;
    onSubmit: (data: any) => void;
    isLoading?: boolean;
}

export function SceneFormDialog({initialData, onSubmit, isLoading}: SceneFormDialogProps) {
    const {data: controls = []} = useControls();
    const {
        control,
        register,
        handleSubmit,
        setValue,
        watch,
        formState: {errors, isSubmitting},
        fields,
        append,
        remove,
    } = useSceneForm(initialData);

    const watchedControls = watch("controls") ?? [];

    const addControl = () => {
        const first = controls[0];
        const defaultVal = first ? (first.defaultValue as any) : {};
        append({
            controlId: first?.id ?? 0,
            value: defaultVal,
        });
    };

    const submit: SubmitHandler<any> = (data) => {
        if (!data.name || data.name.trim().length === 0) return;
        if (!data.controls || data.controls.length === 0) return;

        if (data.startHour && !timePattern.test(data.startHour)) return;
        if (data.endHour && !timePattern.test(data.endHour)) return;

        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit(submit)} className="space-y-5">
            <BasicFields register={register} errors={errors} control={control} watch={watch}/>

            <div className="pt-3">
                <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm font-medium">Apparaten *</Label>
                    <Button type="button" variant="ghost" size="sm" onClick={addControl}>
                        + Toevoegen
                    </Button>
                </div>

                <div className="space-y-3">
                    {fields.map((field, index) => (
                        <ControlField
                            key={field.id}
                            field={field}
                            index={index}
                            control={control}
                            controls={controls}
                            watchedControls={watchedControls}
                            remove={remove}
                            setValue={setValue}
                        />
                    ))}
                </div>

                {fields.length === 0 && (
                    <p className="text-xs text-muted-foreground mt-2">
                        Voeg minstens één apparaat toe om de scène te kunnen opslaan.
                    </p>
                )}
            </div>

            <div className="flex gap-2 pt-3">
                <Button
                    type="submit"
                    className="flex-1"
                    disabled={isSubmitting || isLoading || fields.length === 0}
                >
                    {isSubmitting || isLoading ? "Bezig..." : initialData ? "Opslaan" : "Aanmaken"}
                </Button>
            </div>
        </form>
    );
}