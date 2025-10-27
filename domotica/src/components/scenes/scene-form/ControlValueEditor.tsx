import {useEffect, useRef, useState} from "react";
import {Input} from "@/components/ui/input.tsx";
import {Label} from "@/components/ui/label.tsx";
import {Switch} from "@/components/ui/switch.tsx";
import type {ControlValue} from "@/types";

interface ControlValueEditorProps {
    control: any;
    value: ControlValue;
    onChange: (val: ControlValue) => void;
}

export function ControlValueEditor({control, value, onChange}: ControlValueEditorProps) {
    const [local, setLocal] = useState<any>(value || {});
    const debounceRef = useRef<number | null>(null);

    useEffect(() => {
        setLocal(value || {});
    }, [value, control.id]);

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

    if (control.type === "light") {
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

    if (control.type === "heating") {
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

    if (control.type === "audio") {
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

    if (control.type === "doorlock") {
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
}