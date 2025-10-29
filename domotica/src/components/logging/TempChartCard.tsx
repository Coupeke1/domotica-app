import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {Thermometer} from 'lucide-react';

export function TempChartCard({series}: { series: { time: string; temperature: number }[] }) {
    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Thermometer className="h-5 w-5 text-muted-foreground"/>
                    Temperature Trend (Hourly)
                </CardTitle>
            </CardHeader>
            <CardContent>
                {series.length === 0 ? (
                    <div className="h-64 flex items-center justify-center border border-dashed rounded-lg bg-muted/20">
                        <div className="text-center space-y-2">
                            <Thermometer className="h-8 w-8 text-muted-foreground mx-auto"/>
                            <p className="text-sm text-muted-foreground">No temperature logs found</p>
                        </div>
                    </div>
                ) : (
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={series} margin={{top: 5, right: 20, left: 0, bottom: 5}}>
                                <CartesianGrid strokeDasharray="3 3" className="opacity-30"/>
                                <XAxis
                                    dataKey="time"
                                    tick={{fontSize: 12}}
                                    tickLine={false}
                                    axisLine={{stroke: 'hsl(var(--border))'}}
                                />
                                <YAxis
                                    domain={['auto', 'auto']}
                                    tick={{fontSize: 12}}
                                    tickLine={false}
                                    axisLine={{stroke: 'hsl(var(--border))'}}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        border: '1px solid hsl(var(--border))',
                                        borderRadius: '6px',
                                    }}
                                />
                                <Legend/>
                                <Line
                                    type="monotone"
                                    dataKey="temperature"
                                    stroke="hsl(var(--primary))"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{r: 4, strokeWidth: 0}}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}