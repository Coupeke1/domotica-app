import {useEffect, useRef} from "react";
import {useFieldArray, useForm} from "react-hook-form";
import type {GlobalScene, UserScene} from "@/types";
import type {SceneControlForm, SceneFormValues} from "@/components/scenes/SceneForm.ts";

export function useSceneForm(initialData?: Partial<UserScene> | Partial<GlobalScene> | null) {
    const defaultValues: SceneFormValues = {
        name: "",
        description: null,
        image: null,
        isGlobal: false,
        controls: [],
        startHour: null,
        endHour: null,
    };

    const form = useForm<SceneFormValues>({defaultValues});
    const fieldArray = useFieldArray({
        control: form.control,
        name: "controls",
    });

    const lastInitialIdRef = useRef<any>(null);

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
            form.reset(next);
            if (fieldArray.fields.length !== next.controls.length) {
                fieldArray.replace(next.controls);
            }
        }
    }, [initialData, form.reset, fieldArray.replace, fieldArray.fields.length]);

    return {
        ...form,
        ...fieldArray,
    };
}