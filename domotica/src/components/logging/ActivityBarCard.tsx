import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {BarChart3} from "lucide-react";
import {Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";

export function ActivityBarCard({data}: { data: { name: string; count: number }[] }) {
    return (
        <Card className="w-full shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-purple-500/10">
                        <BarChart3 className="h-4 w-4 text-purple-600 dark:text-purple-400"/>
                    </div>
                    <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                        Activity per Control
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <div className="h-72 flex items-center justify-center border-2 border-dashed rounded-xl bg-gradient-to-br from-muted/20 to-muted/5">
                        <div className="text-center space-y-2">
                            <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto opacity-50"/>
                            <p className="text-sm text-muted-foreground font-medium">No activity data</p>
                        </div>
                    </div>
                ) : (
                    <div className="h-72 rounded-lg border bg-gradient-to-br from-muted/5 to-transparent p-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data} margin={{top: 5, right: 20, left: 0, bottom: 5}}>
                                <defs>
                                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={1}/>
                                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.6}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" className="opacity-20"/>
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
                                        backgroundColor: 'hsl(var(--background))',
                                        border: '1px solid hsl(var(--border))',
                                        borderRadius: '8px',
                                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                    }}
                                    cursor={{fill: 'hsl(var(--muted) / 0.2)'}}
                                />
                                <Bar
                                    dataKey="count"
                                    fill="url(#barGradient)"
                                    radius={[6, 6, 0, 0]}
                                    className="transition-opacity"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}