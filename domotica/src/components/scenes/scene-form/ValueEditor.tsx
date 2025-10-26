import React, {useMemo} from "react";
import {ControlValueEditor} from "./ControlValueEditor.tsx";
import type {ControlValue} from "@/types";

interface ValueEditorProps {
    controlId: number;
    value: ControlValue;
    onChange: (val: ControlValue) => void;
    controls: any[];
}

export const ValueEditor = React.memo(({controlId, value, onChange, controls}: ValueEditorProps) => {
    const ctrl = useMemo(() => controls.find((c) => c.id === controlId) ?? null, [controlId, controls]);

    if (!ctrl) return <div className="text-sm text-muted-foreground">Selecteer een apparaat</div>;

    return <ControlValueEditor control={ctrl} value={value} onChange={onChange}/>;
});

ValueEditor.displayName = "ValueEditor";