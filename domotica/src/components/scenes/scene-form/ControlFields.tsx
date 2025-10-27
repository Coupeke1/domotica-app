import {Controller} from "react-hook-form";
import {Button} from "@/components/ui/button";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {ValueEditor} from "./ValueEditor";
import type {ControlValue} from "@/types";

interface ControlFieldProps {
    field: any;
    index: number;
    control: any;
    controls: any[];
    watchedControls: any[];
    remove: (index: number) => void;
    setValue: any;
}

export function ControlField({
                                 field,
                                 index,
                                 control,
                                 controls,
                                 watchedControls,
                                 remove,
                                 setValue
                             }: ControlFieldProps) {
    const selectedControlId = Number(watchedControls?.[index]?.controlId ?? field.controlId ?? controls[0]?.id ?? 0);

    return (
        <div className="rounded-lg border border-border/60 bg-muted/30 p-3 space-y-2">
            <div className="flex items-center gap-2">
                <Controller
                    control={control}
                    name={`controls.${index}.controlId`}
                    render={({field: {value, onChange}}) => (
                        <Select
                            value={String(value ?? selectedControlId)}
                            onValueChange={(v) => {
                                const newId = Number(v);
                                const newCtrl = controls.find((c) => c.id === newId);
                                onChange(newId);
                                setValue(
                                    `controls.${index}.value`,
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
                    onClick={() => remove(index)}
                >
                    Verwijder
                </Button>
            </div>

            <Controller
                control={control}
                name={`controls.${index}.value`}
                render={({field: {value, onChange}}) => (
                    <div className="pl-1 bg-muted/20 p-2 rounded-md shadow-sm">
                        <ValueEditor
                            controlId={selectedControlId}
                            value={value as ControlValue}
                            onChange={onChange}
                            controls={controls}
                        />
                    </div>
                )}
            />
        </div>
    );
}