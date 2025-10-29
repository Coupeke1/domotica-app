import React, {useEffect, useRef, useState} from 'react';

export function ChartWrapper({children, className, minHeight = 200}: {
    children: React.ReactNode;
    className?: string;
    minHeight?: number;
}) {
    const ref = useRef<HTMLDivElement | null>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        // If ResizeObserver is missing (older envs), fall back to mount after a tick
        if (typeof ResizeObserver === 'undefined') {
            const t = setTimeout(() => setReady(el.clientWidth > 0 && el.clientHeight > 0), 50);
            return () => clearTimeout(t);
        }

        const ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const {width, height} = entry.contentRect;
                // only set ready when both > 0
                setReady(width > 0 && height > 0);
            }
        });

        ro.observe(el);
        // initial check
        setReady(el.clientWidth > 0 && el.clientHeight > 0);

        return () => ro.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`min-w-0 ${className ?? ''}`}
            style={{minHeight}}
            // ensure non-zero CSS baseline and allow Recharts to find proper size once ready
        >
            {ready ? children : null}
        </div>
    );
}
