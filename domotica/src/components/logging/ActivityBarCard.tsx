import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {BarChart3} from "lucide-react";
import {Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";

export function ActivityBarCard({data}: { data: { name: string; count: number }[] }) {
    const COLORS = [
        'hsl(var(--chart-1))',
        'hsl(var(--chart-2))',
        'hsl(var(--chart-3))',
        'hsl(var(--chart-4))',
        'hsl(var(--chart-5))',
    ];

    return (
        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-purple-500/10">
                        <BarChart3 className="h-4 w-4 text-purple-600 dark:text-purple-400"/>
                    </div>
                    Activity per Control
                </CardTitle>
                <CardDescription>Totaal aantal acties per apparaat</CardDescription>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <div
                        className="h-72 flex items-center justify-center border-2 border-dashed rounded-xl bg-muted/20">
                        <div className="text-center space-y-2">
                            <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto opacity-50"/>
                            <p className="text-sm text-muted-foreground">No activity data</p>
                        </div>
                    </div>
                ) : (
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data} margin={{top: 5, right: 20, left: 10, bottom: 5}}>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3}/>
                                <XAxis
                                    dataKey="name"
                                    tick={{fontSize: 11, fill: 'hsl(var(--muted-foreground))'}}
                                    tickLine={false}
                                    axisLine={{stroke: 'hsl(var(--border))'}}
                                />
                                <YAxis
                                    tick={{fontSize: 11, fill: 'hsl(var(--muted-foreground))'}}
                                    tickLine={false}
                                    axisLine={{stroke: 'hsl(var(--border))'}}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--popover))',
                                        border: '1px solid hsl(var(--border))',
                                        borderRadius: '8px',
                                        color: 'hsl(var(--popover-foreground))',
                                    }}
                                    labelStyle={{color: 'hsl(var(--popover-foreground))'}}
                                    cursor={{fill: 'hsl(var(--accent))'}}
                                />
                                <Bar
                                    dataKey="count"
                                    radius={[6, 6, 0, 0]}
                                >
                                    {data.map((_entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={COLORS[index % COLORS.length] || 'hsl(var(--primary))'}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}