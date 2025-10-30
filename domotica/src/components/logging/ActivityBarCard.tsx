import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {BarChart3} from "lucide-react";
import {Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";
import {ChartWrapper} from "@/helpers/ChartWrapper.tsx";

type SimpleTooltipProps = {
    active?: boolean;
    payload?: Array<{ value?: number } | any>;
    label?: string | number;
};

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
                }}>
                <p className="text-xs opacity-80">{label}</p>
                <p className="text-sm font-medium">Aantal: {value}</p>
            </div>
        );
    }
    return null;
}

export function ActivityBarCard({data}: { data: { name: string; count: number }[] }) {

    return (
        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <div
                        className="p-1.5 rounded-lg"
                        style={{backgroundColor: 'color-mix(in srgb, var(--color-primary) 8%, transparent)'}}
                    >
                        <BarChart3 className="h-4 w-4" style={{color: 'var(--color-primary)'}}/>
                    </div>
                    Activiteit per apparaat
                </CardTitle>
                <CardDescription>Overzicht van het aantal acties per apparaat</CardDescription>
            </CardHeader>

            <CardContent>
                {data.length === 0 ? (
                    <div
                        className="h-72 flex items-center justify-center border-2 border-dashed rounded-xl"
                        style={{
                            borderColor: 'var(--color-border)',
                            backgroundColor: 'color-mix(in srgb, var(--color-muted) 8%, transparent)',
                        }}
                    >
                        <div className="text-center space-y-2">
                            <BarChart3 className="h-8 w-8 mx-auto"
                                       style={{color: 'var(--color-muted-foreground)', opacity: 0.6}}/>
                            <p className="text-sm" style={{color: 'var(--color-muted-foreground)'}}>Geen
                                activiteitsdata</p>
                        </div>
                    </div>
                ) : (
                    <ChartWrapper className="h-72 min-h-[200px]" minHeight={200}>
                        <ResponsiveContainer width="100%" height="100%" aspect={900 / 700}>
                            <BarChart data={data} margin={{top: 5, right: 30, bottom: 5}}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.3}/>
                                <XAxis
                                    dataKey="name"
                                    tick={{fontSize: 11, fill: 'var(--color-muted-foreground)'}}
                                    tickLine={false}
                                    axisLine={{stroke: 'var(--color-border)'}}
                                />
                                <YAxis
                                    tick={{fontSize: 11, fill: 'var(--color-muted-foreground)'}}
                                    tickLine={false}
                                    axisLine={{stroke: 'var(--color-border)'}}
                                />
                                <Tooltip
                                    content={<CustomTooltip/>}
                                    cursor={{fill: 'color-mix(in srgb, var(--color-accent) 8%, transparent)'}}
                                />
                                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                                    {data.map((_entry, index) => (
                                        <Cell key={`cell-${index}`} fill='var(--color-popover-foreground)'/>
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartWrapper>
                )}
            </CardContent>
        </Card>
    );
}