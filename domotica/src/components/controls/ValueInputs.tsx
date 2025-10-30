import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";

const numericProps = {
    light: {min: 0, max: 100, step: 1},
    heating: {min: 15, max: 30, step: 0.5},
    audio: {min: 0, max: 100, step: 1},
};

interface ValueInputsProps {
    selectedType: "light" | "heating" | "audio" | "doorlock";
    register: any;
    watch: any;
    setValue: any;
}

export function ValueInputs({selectedType, register, watch, setValue}: ValueInputsProps) {
    const isBooleanType = selectedType === "doorlock";
    const isNumericType = ["heating", "audio", "light"].includes(selectedType);

    if (isBooleanType) {
        return (
            <>
                <div className="grid w-full max-w-lg items-center gap-1">
                    <Label>Standaardwaarde</Label>
                    <Select
                        onValueChange={(v) => setValue("defaultValue", v === "true")}
                        value={String(watch("defaultValue"))}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Kies standaardwaarde"/>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="true">Open</SelectItem>
                            <SelectItem value="false">Dicht</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid w-full max-w-lg items-center gap-1">
                    <Label>Huidige waarde</Label>
                    <Select
                        onValueChange={(v) => setValue("value", v === "true")}
                        value={String(watch("value"))}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Kies waarde"/>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="true">Open</SelectItem>
                            <SelectItem value="false">Dicht</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </>
        );
    }

    if (isNumericType) {
        const props = numericProps[selectedType];
        return (
            <>
                <div className="grid w-full max-w-lg items-center gap-1">
                    <Label>Standaardwaarde</Label>
                    <Input
                        type="number"
                        {...props}
                        {...register("defaultValue", {valueAsNumber: true})}
                    />
                </div>

                <div className="grid w-full max-w-lg items-center gap-1">
                    <Label>Huidige waarde</Label>
                    <Input
                        type="number"
                        {...props}
                        {...register("value", {valueAsNumber: true})}
                    />
                </div>
            </>
        );
    }

    return null;
}