import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {Thermometer} from 'lucide-react';

export function TempChartCard({series}: { series: { time: string; temperature: number }[] }) {
    return (
        <Card className="w-full shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-blue-500/10">
                        <Thermometer className="h-4 w-4 text-blue-600 dark:text-blue-400"/>
                    </div>
                    <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                        Temperature Trend (Hourly)
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                {series.length === 0 ? (
                    <div
                        className="h-64 flex items-center justify-center border-2 border-dashed rounded-xl bg-gradient-to-br from-muted/20 to-muted/5">
                        <div className="text-center space-y-2">
                            <Thermometer className="h-8 w-8 text-muted-foreground mx-auto opacity-50"/>
                            <p className="text-sm text-muted-foreground font-medium">No temperature logs found</p>
                        </div>
                    </div>
                ) : (
                    <div className="h-64 rounded-lg border bg-gradient-to-br from-muted/5 to-transparent p-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={series} margin={{top: 5, right: 20, left: 0, bottom: 5}}>
                                <defs>
                                    <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" className="opacity-20"/>
                                <XAxis
                                    dataKey="time"
                                    tick={{fontSize: 11, fill: 'hsl(var(--muted-foreground))'}}
                                    tickLine={false}
                                    axisLine={{stroke: 'hsl(var(--border))'}}
                                />
                                <YAxis
                                    domain={['auto', 'auto']}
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
                                />
                                <Legend/>
                                <Line
                                    type="monotone"
                                    dataKey="temperature"
                                    stroke="hsl(var(--primary))"
                                    strokeWidth={2.5}
                                    dot={false}
                                    activeDot={{r: 5, strokeWidth: 2, stroke: 'hsl(var(--background))'}}
                                    fill="url(#tempGradient)"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}