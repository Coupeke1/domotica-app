import React, {useEffect, useMemo, useRef, useState} from "react";
import {Controller, type SubmitHandler, useFieldArray, useForm} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Checkbox} from "@/components/ui/checkbox";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {useControls} from "@/hooks/controls/useControls.tsx";
import type {ControlValue, GlobalScene, UserScene} from "@/types";
import {Switch} from "@/components/ui/switch.tsx";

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
    startHour?: string | null;
    endHour?: string | null;
}

const timePattern = /^\d{2}:\d{2}$/;

export function SceneFormDialog({
                                    initialData,
                                    onSubmit,
                                    isLoading,
                                }: {
    initialData?: Partial<UserScene> | Partial<GlobalScene> | null;
    onSubmit: (data: SceneFormValues) => void;
    isLoading?: boolean;
}) {
    const {data: controls = []} = useControls();

    const defaultValues: SceneFormValues = {
        name: "",
        description: null,
        image: null,
        isGlobal: false,
        controls: [],
        startHour: null,
        endHour: null,
    };

    const {
        control,
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: {errors, isSubmitting},
    } = useForm<SceneFormValues>({defaultValues});

    const {fields, append, remove, replace} = useFieldArray({
        control,
        name: "controls",
    });

    const lastInitialIdRef = React.useRef<any>(null);

    useEffect(() => {
        const makeInitial = (): SceneFormValues => {
            if (!initialData) return defaultValues;
            const d: any = initialData;
            const mappedControls = (d.controls ?? []).map((c: any) => ({
                controlId: Number(c.controlId),
                value: c.value ?? {},
            })) as SceneControlForm[];
            return {
                name: d.name ?? "",
                description: d.description ?? null,
                image: d.image ?? null,
                isGlobal: (d as any).isGlobal ?? false,
                controls: mappedControls,
                startHour: (d as any).startHour ?? null,
                endHour: (d as any).endHour ?? null,
            } as SceneFormValues;
        };

        const next = makeInitial();
        const incomingId = (initialData && ((initialData as any).id ?? JSON.stringify(next.controls))) ?? "new";
        if (lastInitialIdRef.current !== incomingId) {
            lastInitialIdRef.current = incomingId;
            reset(next);
            if (fields.length !== next.controls.length) {
                replace(next.controls);
            }
        }
    }, [initialData, reset, replace, fields.length]);

    const watchedControls = watch("controls") ?? [];
    const addControl = () => {
        const first = controls[0];
        const defaultVal = first ? (first.defaultValue as ControlValue) : ({} as ControlValue);
        append({
            controlId: first?.id ?? 0,
            value: defaultVal,
        });
    };

    const ValueEditor = React.memo(({
                                        controlId,
                                        value,
                                        onChange,
                                    }: {
        controlId: number;
        value: ControlValue;
        onChange: (val: ControlValue) => void;
    }) => {
        const ctrl = useMemo(() => controls.find((c) => c.id === controlId) ?? null, [controlId]);

        if (!ctrl) return <div className="text-sm text-muted-foreground">Selecteer een apparaat</div>;

        const [local, setLocal] = useState<any>(value || {});
        const debounceRef = useRef<number | null>(null);

        useEffect(() => {
            setLocal(value || {});
        }, [value, controlId]);

        const pushChange = (nextObj: any) => {
            if (debounceRef.current) window.clearTimeout(debounceRef.current);
            debounceRef.current = window.setTimeout(() => {
                onChange(nextObj as ControlValue);
                debounceRef.current = null;
            }, 250);
        };

        const pushImmediate = (nextObj: any) => {
            if (debounceRef.current) window.clearTimeout(debounceRef.current);
            debounceRef.current = null;
            onChange(nextObj as ControlValue);
        };

        const setAndPush = (patch: any) => {
            setLocal((prev: any) => {
                const next = {...prev, ...patch};
                pushChange(next);
                return next;
            });
        };

        if (ctrl.type === "light") {
            return (
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1 text-sm">
                        <Label className="font-medium">Helderheid (%)</Label>
                        <Input
                            type="number"
                            value={String(local.brightness ?? 100)}
                            onChange={(e) => setLocal((p: any) => ({...p, brightness: Number(e.target.value)}))}
                            onBlur={() => pushChange(local)}
                            min={0}
                            max={100}
                            className="w-24"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <Label className="text-sm">Ingeschakeld</Label>
                        <Switch
                            checked={!!local.on_off}
                            onCheckedChange={(v: boolean) => {
                                const next = {...local, on_off: v};
                                setLocal(next);
                                pushImmediate(next);
                            }}
                        />
                    </div>
                </div>
            );
        }

        if (ctrl.type === "heating") {
            return (
                <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Temperatuur (°C)</Label>
                    <Input
                        type="number"
                        value={String(local.temperature ?? 20)}
                        onChange={(e) => setLocal((p: any) => ({...p, temperature: Number(e.target.value)}))}
                        onBlur={() => pushChange(local)}
                        min={5}
                        max={30}
                        step={0.5}
                        className="w-24"
                    />
                </div>
            );
        }

        if (ctrl.type === "audio") {
            return (
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium">Volume (%)</Label>
                        <Input
                            type="number"
                            value={String(local.volume ?? 50)}
                            onChange={(e) => setLocal((p: any) => ({...p, volume: Number(e.target.value)}))}
                            onBlur={() => pushChange(local)}
                            min={0}
                            max={100}
                            className="w-24"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <Label className="text-sm font-medium">Playlist</Label>
                        <Input
                            value={local.playlist ?? ""}
                            onChange={(e) => setAndPush({playlist: e.target.value})}
                            placeholder="Naam playlist"
                            className="w-48"
                        />
                    </div>
                </div>
            );
        }

        if (ctrl.type === "doorlock") {
            return (
                <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Vergrendeld</Label>
                    <Switch
                        checked={!!local.locked}
                        onCheckedChange={(v: boolean) => {
                            const next = {...local, locked: v};
                            setLocal(next);
                            pushImmediate(next);
                        }}
                    />
                </div>
            );
        }

        return <div className="text-sm text-muted-foreground">Geen instelbare waarden voor dit type.</div>;
    });

    ValueEditor.displayName = "ValueEditor";

    const submit: SubmitHandler<SceneFormValues> = (data) => {
        if (!data.name || data.name.trim().length === 0) return;
        if (!data.controls || data.controls.length === 0) return;

        if (data.startHour && !timePattern.test(data.startHour)) return;
        if (data.endHour && !timePattern.test(data.endHour)) return;

        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit(submit)} className="space-y-5">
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
                <Label htmlFor="image" className="text-sm font-medium">Afbeelding (URL)</Label>
                <Input id="image" {...register("image")} placeholder="https://..."/>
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

            <div className="pt-3">
                <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm font-medium">Apparaten *</Label>
                    <Button type="button" variant="ghost" size="sm" onClick={addControl}>
                        + Toevoegen
                    </Button>
                </div>

                <div className="space-y-3">
                    {fields.map((f, idx) => {
                        const selectedControlId = Number(watchedControls?.[idx]?.controlId ?? f.controlId ?? controls[0]?.id ?? 0);

                        return (
                            <div
                                key={f.id}
                                className="rounded-lg border border-border/60 bg-muted/30 p-3 space-y-2"
                            >
                                <div className="flex items-center gap-2">
                                    <Controller
                                        control={control}
                                        name={`controls.${idx}.controlId`}
                                        render={({field: {value, onChange}}) => (
                                            <Select
                                                value={String(value ?? selectedControlId)}
                                                onValueChange={(v) => {
                                                    const newId = Number(v);
                                                    const newCtrl = controls.find((c) => c.id === newId);
                                                    onChange(newId);
                                                    setValue(
                                                        `controls.${idx}.value`,
                                                        newCtrl ? (newCtrl.defaultValue as ControlValue) : ({} as ControlValue),
                                                        {shouldDirty: true, shouldTouch: true}
                                                    );
                                                }}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Selecteer apparaat"/>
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

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="shrink-0"
                                        onClick={() => remove(idx)}
                                    >
                                        Verwijder
                                    </Button>
                                </div>

                                <Controller
                                    control={control}
                                    name={`controls.${idx}.value`}
                                    render={({field: {value, onChange}}) => (
                                        <div className="pl-1 bg-muted/20 p-2 rounded-md shadow-sm">
                                            <ValueEditor
                                                controlId={selectedControlId}
                                                value={value as ControlValue}
                                                onChange={onChange}
                                            />
                                        </div>
                                    )}
                                />
                            </div>
                        );
                    })}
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