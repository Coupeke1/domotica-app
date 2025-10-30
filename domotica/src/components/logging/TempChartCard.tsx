import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {Thermometer} from 'lucide-react';
import {ChartWrapper} from "@/helpers/ChartWrapper.tsx";

type SimpleTooltipProps = {
    active?: boolean;
    payload?: Array<{ value?: number } | any>;
    label?: string | number;
};

// Custom NL tooltip
function CustomTooltip({active, payload, label}: SimpleTooltipProps) {
    if (active && payload && payload.length) {
        const value = payload[0]?.value ?? 0;
        return (
            <div
                className="p-2 rounded-md shadow-sm"
                style={{
                    backgroundColor: 'var(--color-popover)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-popover-foreground)',
                    minWidth: 120,
                }}
            >
                <p className="text-xs opacity-80">{label}</p>
                <p className="text-sm font-medium">Temperatuur: {value}°C</p>
            </div>
        );
    }
    return null;
}

export function TempChartCard({series}: { series: { time: string; temperature: number }[] }) {
    return (
        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <div
                        className="p-1.5 rounded-lg"
                        style={{backgroundColor: 'color-mix(in srgb, var(--color-primary) 8%, transparent)'}}
                    >
                        <Thermometer className="h-4 w-4" style={{color: 'var(--color-primary)'}}/>
                    </div>
                    Temperatuurtrend
                </CardTitle>
                <CardDescription>Gemiddelde temperatuur per uur</CardDescription>
            </CardHeader>

            <CardContent>
                {series.length === 0 ? (
                    <div
                        className="h-64 flex items-center justify-center border-2 border-dashed rounded-xl"
                        style={{
                            borderColor: 'var(--color-border)',
                            backgroundColor: 'color-mix(in srgb, var(--color-muted) 8%, transparent)',
                        }}
                    >
                        <div className="text-center space-y-2">
                            <Thermometer
                                className="h-8 w-8 mx-auto"
                                style={{color: 'var(--color-muted-foreground)', opacity: 0.6}}
                            />
                            <p className="text-sm" style={{color: 'var(--color-muted-foreground)'}}>
                                Geen temperatuurgegevens
                            </p>
                        </div>
                    </div>
                ) : (
                    <ChartWrapper className="h-64 min-h-[200px]" minHeight={200}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={series} margin={{top: 5, right: 20, left: 10, bottom: 5}}>
                                <defs>
                                    <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3}/>
                                <XAxis
                                    dataKey="time"
                                    tick={{fontSize: 11, fill: 'var(--color-muted-foreground)'}}
                                    tickLine={false}
                                    axisLine={{stroke: 'var(--color-border)'}}
                                />
                                <YAxis
                                    domain={['auto', 'auto']}
                                    tick={{fontSize: 11, fill: 'var(--color-muted-foreground)'}}
                                    tickLine={false}
                                    axisLine={{stroke: 'var(--color-border)'}}
                                    label={{
                                        value: '°C',
                                        angle: -90,
                                        position: 'insideLeft',
                                        fill: 'var(--color-muted-foreground)',
                                    }}
                                />
                                <Tooltip
                                    content={<CustomTooltip/>}
                                    cursor={{fill: 'color-mix(in srgb, var(--color-accent) 8%, transparent)'}}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="temperature"
                                    stroke="var(--color-primary)"
                                    strokeWidth={2.5}
                                    dot={false}
                                    activeDot={{
                                        r: 5,
                                        strokeWidth: 2,
                                        stroke: 'var(--color-background)',
                                        fill: 'var(--color-primary)',
                                    }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </ChartWrapper>
                )}
            </CardContent>
        </Card>
    );
}
