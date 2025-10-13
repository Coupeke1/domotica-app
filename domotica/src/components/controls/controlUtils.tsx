import type {ControlFormValues} from "@/components/controls/ControlFormDialog.tsx";

export const getDefaultValuesForType = (type: ControlFormValues["type"]) => {
    switch (type) {
        case "light":
            return {defaultValue: 0, value: 0};
        case "heating":
            return {defaultValue: 16, value: 16};
        case "audio":
            return {defaultValue: 0, value: 0};
        case "doorlock":
            return {defaultValue: false, value: false};
    }
};
