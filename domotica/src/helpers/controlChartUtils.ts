import type {ControlFormValues} from "@/types";

export const clampIntPercent = (n: number) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

export function mapFormValuesToControlValue(form: ControlFormValues) {
    const { type, defaultValue, value } = form;

    switch (type) {
        case "light": {
            const defBrightness = Number(defaultValue || 0);
            const valBrightness = Number(value || 0);
            return {
                defaultValueObj: {
                    on_off: defBrightness > 0,
                    brightness: clampIntPercent(defBrightness),
                },
                valueObj: {
                    on_off: valBrightness > 0,
                    brightness: clampIntPercent(valBrightness),
                },
            };
        }
        case "heating": {
            const defTemp = Number(defaultValue || 0);
            const valTemp = Number(value || 0);
            return {
                defaultValueObj: { temperature: defTemp },
                valueObj: { temperature: valTemp },
            };
        }
        case "audio": {
            const defVol = Number(defaultValue || 0);
            const valVol = Number(value || 0);
            return {
                defaultValueObj: { volume: defVol, playlist: "" },
                valueObj: { volume: valVol, playlist: "" },
            };
        }
        case "doorlock": {
            const defOpen = Boolean(defaultValue);
            const valOpen = Boolean(value);
            return {
                defaultValueObj: { locked: !defOpen },
                valueObj: { locked: !valOpen },
            };
        }
        default:
            return { defaultValueObj: defaultValue, valueObj: value };
    }
}