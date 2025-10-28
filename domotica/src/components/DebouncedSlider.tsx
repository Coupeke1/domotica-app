import {type JSX, useEffect, useRef, useState} from 'react';
import {Slider} from '@/components/ui/slider.tsx';

interface DebouncedSliderProps {
    value: number;
    onValueChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    delay?: number;
    className?: string;
    label?: string | JSX.Element;
}

export const DebouncedSlider = ({
                                    value,
                                    onValueChange,
                                    min = 0,
                                    max = 100,
                                    step = 1,
                                    delay = 300,
                                    className,
                                    label
                                }: DebouncedSliderProps) => {
    const [localValue, setLocalValue] = useState(value);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    const handleValueChange = (newValue: number[]) => {
        const numericValue = newValue[0];
        setLocalValue(numericValue);

        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => {
            onValueChange(numericValue);
        }, delay);
    };

    const formatLabel = () => {
        if (typeof label !== 'string') return label;

        if (label.startsWith('Helderheid:')) {
            return `Helderheid: ${localValue}%`;
        }
        if (label.startsWith('Temperatuur:')) {
            return `Temperatuur: ${localValue}°C`;
        }
        if (label.startsWith('Volume:')) {
            return `Volume: ${localValue}`;
        }
        return label;
    };

    return (
        <div>
            {label && <label className="text-xs text-muted-foreground">
                {formatLabel()}
            </label>}
            <Slider
                value={[localValue]}
                min={min}
                max={max}
                step={step}
                className={className}
                onValueChange={handleValueChange}
            />
        </div>
    );
};