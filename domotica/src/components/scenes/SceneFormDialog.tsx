import React, { useEffect, useMemo } from "react";
import { useForm, useFieldArray, Controller, type SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useControls } from "@/hooks/controls/useControls.tsx";
import type { ControlValue, GlobalScene, UserScene } from "@/types";

export interface SceneControlForm {
    controlId: number;
    value: ControlValue;
}

export interface SceneFormValues {
    name: string;
    description?: string | null;
    image?: string | null;
    isGlobal?: boolean;
    controls: SceneControlForm[];
}

export function SceneFormDialog({
                                    initialData,
                                    onSubmit,
                                    isLoading,
                                }: {
    initialData?: Partial<UserScene> | Partial<GlobalScene> | null;
    onSubmit: (data: SceneFormValues) => void;
    isLoading?: boolean;
}) {
    const { data: controls = [] } = useControls();

    const defaultValues: SceneFormValues = {
        name: "",
        description: null,
        image: null,
        isGlobal: false,
        controls: [],
    };

    const {
        control,
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<SceneFormValues>({ defaultValues });

    const { fields, append, remove, replace } = useFieldArray({
        control,
        name: "controls",
    });

    useEffect(() => {
        if (initialData) {
            const d: any = initialData;
            const initialControls = (d.controls ?? []).map((c: any) => ({
                controlId: c.controlId,
                value: c.value,
            }));
            reset({
                name: d.name ?? "",
                description: d.description ?? null,
                image: d.image ?? null,
                isGlobal: (d as any).isGlobal ?? false,
                controls: initialControls,
            });
            replace(initialControls);
        } else {
            reset(defaultValues);
            replace([]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialData]);

    const watchedControls = watch("controls") ?? [];

    const addControl = () => {
        const first = controls[0];
        const defaultVal = first ? (first.defaultValue as ControlValue) : ({} as ControlValue);
        append({
            controlId: first?.id ?? 0,
            value: defaultVal,
        });
    };

    const ValueEditor: React.FC<{
        controlId: number;
        value: ControlValue;
        onChange: (val: ControlValue) => void;
    }> = ({ controlId, value, onChange }) => {
        const ctrl = useMemo(() => controls.find((c) => c.id === controlId) ?? null, [controls, controlId]);
        if (!ctrl) return <div className="text-sm text-muted-foreground">Selecteer een apparaat</div>;

        const val = value ?? (ctrl.defaultValue as any ?? {});

        if (ctrl.type === "light") {
            return (
                <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="flex items-center gap-2">
                        <Checkbox
                            checked={!!(val as any).on_off}
                            onCheckedChange={(v: any) =>
                                onChange({ ...(val as any), on_off: !!v, brightness: (val as any).brightness ?? 100 })
                            }
                        />
                        <Label>Aan</Label>
                    </div>
                    <div>
                        <Label>Brightness</Label>
                        <Input
                            type="number"
                            value={(val as any).brightness ?? 100}
                            onChange={(e) => onChange({ ...(val as any), brightness: Number(e.target.value) })}
                            min={0}
                            max={100}
                        />
                    </div>
                </div>
            );
        }

        if (ctrl.type === "heating") {
            return (
                <div className="mt-2">
                    <Label>Temperatuur (°C)</Label>
                    <Input
                        type="number"
                        value={(val as any).temperature ?? 20}
                        onChange={(e) => onChange({ ...(val as any), temperature: Number(e.target.value) })}
                    />
                </div>
            );
        }

        if (ctrl.type === "audio") {
            return (
                <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                        <Label>Volume</Label>
                        <Input
                            type="number"
                            value={(val as any).volume ?? 0}
                            onChange={(e) => onChange({ ...(val as any), volume: Number(e.target.value) })}
                            min={0}
                            max={100}
                        />
                    </div>
                    <div>
                        <Label>Playlist</Label>
                        <Input
                            value={(val as any).playlist ?? ""}
                            onChange={(e) => onChange({ ...(val as any), playlist: e.target.value })}
                        />
                    </div>
                </div>
            );
        }

        if (ctrl.type === "doorlock") {
            return (
                <div className="mt-2 flex items-center gap-2">
                    <Checkbox
                        checked={!!(val as any).locked}
                        onCheckedChange={(v: any) => onChange({ ...(val as any), locked: !!v })}
                    />
                    <Label>Locked</Label>
                </div>
            );
        }

        return null;
    };

    const submit: SubmitHandler<SceneFormValues> = (data) => {
        // basic client-side validation
        if (!data.name || data.name.trim().length === 0) {
            return;
        }
        if (!data.controls || data.controls.length === 0) {
            return;
        }
        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit(submit)} className="space-y-4">
            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="name">Naam *</Label>
                <Input id="name" {...register("name", { required: "Naam is verplicht" })} />
                {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
            </div>

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="description">Omschrijving</Label>
                <Input id="description" {...register("description")} />
            </div>

            <div className="grid w-full max-w-lg items-center gap-1">
                <Label htmlFor="image">Image (URL)</Label>
                <Input id="image" {...register("image")} />
            </div>

            <div>
                <div className="flex items-center justify-between">
                    <Label>Controls *</Label>
                    <Button type="button" variant="ghost" onClick={addControl}>+ Control toevoegen</Button>
                </div>

                <div className="space-y-3 mt-2">
                    {fields.map((f, idx) => {
                        const selectedControlId = Number(
                            watchedControls?.[idx]?.controlId ?? f.controlId ?? controls[0]?.id ?? 0
                        );

                        return (
                            <div key={f.id} className="border p-3 rounded">
                                <div className="flex items-center gap-2">
                                    <Controller
                                        control={control}
                                        name={`controls.${idx}.controlId`}
                                        render={({ field: { value, onChange } }) => (
                                            <Select
                                                value={String(value ?? selectedControlId)}
                                                onValueChange={(v) => {
                                                    const newId = Number(v);
                                                    const newCtrl = controls.find((c) => c.id === newId);
                                                    onChange(newId);
                                                    // set default value for changed control
                                                    setValue(
                                                        `controls.${idx}.value`,
                                                        newCtrl ? (newCtrl.defaultValue as ControlValue) : ({} as ControlValue),
                                                        { shouldDirty: true, shouldTouch: true }
                                                    );
                                                }}
                                            >
                                                <SelectTrigger className="min-w-[220px]">
                                                    <SelectValue placeholder="Selecteer apparaat" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {controls.map((c) => (
                                                        <SelectItem key={c.id} value={String(c.id)}>
                                                            {c.name} ({c.type})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />

                                    <div className="ml-auto flex gap-2">
                                        <Button type="button" variant="outline" onClick={() => remove(idx)}>Verwijder</Button>
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <Controller
                                        control={control}
                                        name={`controls.${idx}.value`}
                                        render={({ field: { value, onChange } }) => (
                                            <ValueEditor controlId={selectedControlId} value={value as ControlValue} onChange={(v) => onChange(v)} />
                                        )}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {fields.length === 0 && <p className="text-sm text-muted-foreground mt-2">Voeg minstens één control toe.</p>}
            </div>

            <div className="flex items-center gap-2">
                <Controller
                    control={control}
                    name="isGlobal"
                    render={({ field: { value, onChange } }) => (
                        <Checkbox checked={!!value} onCheckedChange={(v: any) => onChange(!!v)} />
                    )}
                />
                <Label>Globale scène</Label>
            </div>

            <div className="flex gap-1 pt-4">
                <Button type="submit" className="flex-1" disabled={isSubmitting || isLoading || fields.length === 0}>
                    {isSubmitting || isLoading ? "Bezig..." : initialData ? "Opslaan" : "Aanmaken"}
                </Button>
            </div>
        </form>
    );
}
