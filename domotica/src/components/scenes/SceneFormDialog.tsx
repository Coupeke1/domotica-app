import React, { useEffect, useMemo, useRef, useState } from "react";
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
import type {
    ControlValue,
    GlobalScene,
    UserScene,
    LightControl,
    TemperatureControl,
    AudioControl,
    DoorLockControl,
} from "@/types";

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

    const ValueEditor: React.FC<{
        controlId: number;
        value: ControlValue;
        onChange: (val: ControlValue) => void;
    }> = React.memo(({ controlId, value, onChange }) => {
        const ctrl = useMemo(() => controls.find((c) => c.id === controlId) ?? null, [controls, controlId]);
        if (!ctrl) return <div className="text-sm text-muted-foreground">Selecteer een apparaat</div>;
        const defaultVal = (ctrl.defaultValue ?? {}) as any;
        const makeLocal = (v: any) => {
            const val = v ?? defaultVal;
            switch (ctrl.type) {
                case "light": {
                    const vv = val as LightControl;
                    return {
                        on_off: vv.on_off,
                        brightness: vv.brightness ?? (defaultVal.brightness ?? 100),
                        temperature: (defaultVal.temperature ?? 20),
                        volume: (defaultVal.volume ?? 0),
                        playlist: (defaultVal.playlist ?? ""),
                        locked: !!(vv as any).locked,
                    };
                }
                case "heating": {
                    const vv = val as TemperatureControl;
                    return {
                        on_off: false,
                        brightness: (defaultVal.brightness ?? 100),
                        temperature: vv.temperature ?? (defaultVal.temperature ?? 20),
                        volume: (defaultVal.volume ?? 0),
                        playlist: (defaultVal.playlist ?? ""),
                        locked: false,
                    };
                }
                case "audio": {
                    const vv = val as AudioControl;
                    return {
                        on_off: false,
                        brightness: (defaultVal.brightness ?? 100),
                        temperature: (defaultVal.temperature ?? 20),
                        volume: vv.volume ?? (defaultVal.volume ?? 0),
                        playlist: vv.playlist ?? (defaultVal.playlist ?? ""),
                        locked: false,
                    };
                }
                case "doorlock": {
                    const vv = val as DoorLockControl;
                    return {
                        on_off: false,
                        brightness: (defaultVal.brightness ?? 100),
                        temperature: (defaultVal.temperature ?? 20),
                        volume: (defaultVal.volume ?? 0),
                        playlist: (defaultVal.playlist ?? ""),
                        locked: vv.locked,
                    };
                }
                default:
                    return {
                        on_off: false,
                        brightness: (defaultVal.brightness ?? 100),
                        temperature: (defaultVal.temperature ?? 20),
                        volume: (defaultVal.volume ?? 0),
                        playlist: (defaultVal.playlist ?? ""),
                        locked: false,
                    };
            }
        };

        const [local, setLocal] = useState<any>(() => makeLocal(value));

        useEffect(() => {
            setLocal(makeLocal(value));
        }, [value, controlId, ctrl?.id]);

        const debounceRef = useRef<number | null>(null);

        const pushChange = (nextObj: any) => {
            if (debounceRef.current) window.clearTimeout(debounceRef.current);
            debounceRef.current = window.setTimeout(() => {
                if (ctrl.type === "light") {
                    onChange({ on_off: !!nextObj.on_off, brightness: Number(nextObj.brightness ?? 100) } as LightControl);
                } else if (ctrl.type === "heating") {
                    onChange({ temperature: Number(nextObj.temperature ?? 20) } as TemperatureControl);
                } else if (ctrl.type === "audio") {
                    onChange({ volume: Number(nextObj.volume ?? 0), playlist: nextObj.playlist ?? "" } as AudioControl);
                } else if (ctrl.type === "doorlock") {
                    onChange({ locked: !!nextObj.locked } as DoorLockControl);
                } else {
                    onChange(nextObj as ControlValue);
                }
                debounceRef.current = null;
            }, 250);
        };

        const setAndPush = (patch: any) => {
            setLocal((prev: any) => {
                const next = { ...prev, ...patch };
                pushChange(next);
                return next;
            });
        };

        const pushImmediate = (nextObj: any) => {
            if (debounceRef.current) window.clearTimeout(debounceRef.current);
            debounceRef.current = null;
            if (ctrl.type === "light") {
                onChange({ on_off: !!nextObj.on_off, brightness: Number(nextObj.brightness ?? 100) } as LightControl);
            } else if (ctrl.type === "doorlock") {
                onChange({ locked: !!nextObj.locked } as DoorLockControl);
            } else {
                onChange(nextObj as ControlValue);
            }
        };

        if (ctrl.type === "light") {
            return (
                <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="flex items-center gap-2">
                        <Checkbox
                            checked={!!local.on_off}
                            onCheckedChange={(v: any) => {
                                setLocal((prev: any) => ({ ...prev, on_off: !!v }));
                                pushImmediate({ ...local, on_off: !!v });
                            }}
                        />
                        <Label>Aan</Label>
                    </div>
                    <div>
                        <Label>Brightness</Label>
                        <Input
                            type="number"
                            value={String(local.brightness ?? 100)}
                            onChange={(e) => setAndPush({ brightness: e.target.value })}
                            onBlur={() => pushChange({ ...local, brightness: Number(local.brightness) })}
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
                        value={String(local.temperature ?? 20)}
                        onChange={(e) => setAndPush({ temperature: e.target.value })}
                        onBlur={() => pushChange({ ...local, temperature: Number(local.temperature) })}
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
                            value={String(local.volume ?? 0)}
                            onChange={(e) => setAndPush({ volume: e.target.value })}
                            onBlur={() => pushChange({ ...local, volume: Number(local.volume) })}
                            min={0}
                            max={100}
                        />
                    </div>
                    <div>
                        <Label>Playlist</Label>
                        <Input
                            value={local.playlist ?? ""}
                            onChange={(e) => setAndPush({ playlist: e.target.value })}
                            onBlur={() => pushChange({ ...local })}
                        />
                    </div>
                </div>
            );
        }

        if (ctrl.type === "doorlock") {
            return (
                <div className="mt-2 flex items-center gap-2">
                    <Checkbox
                        checked={!!local.locked}
                        onCheckedChange={(v: any) => {
                            const next = { ...local, locked: !!v };
                            setLocal(next);
                            pushImmediate(next);
                        }}
                    />
                    <Label>Locked</Label>
                </div>
            );
        }

        return null;
    });
    ValueEditor.displayName = "ValueEditor";

    const submit: SubmitHandler<SceneFormValues> = (data) => {
        if (!data.name || data.name.trim().length === 0) return;
        if (!data.controls || data.controls.length === 0) return;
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
                    <Button type="button" variant="ghost" onClick={addControl}>
                        + Control toevoegen
                    </Button>
                </div>

                <div className="space-y-3 mt-2">
                    {fields.map((f, idx) => {
                        const selectedControlId = Number(watchedControls?.[idx]?.controlId ?? f.controlId ?? controls[0]?.id ?? 0);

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
                                        <Button type="button" variant="outline" onClick={() => remove(idx)}>
                                            Verwijder
                                        </Button>
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <Controller
                                        control={control}
                                        name={`controls.${idx}.value`}
                                        render={({ field: { value, onChange } }) => (
                                            <ValueEditor controlId={selectedControlId} value={value as ControlValue} onChange={onChange} />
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
                    render={({ field: { value, onChange } }) => <Checkbox checked={!!value} onCheckedChange={(v: any) => onChange(!!v)} />}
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
