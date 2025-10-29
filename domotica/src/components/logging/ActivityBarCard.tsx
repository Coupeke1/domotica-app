import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {BarChart3} from 'lucide-react';

export function ActivityBarCard({data}: { data: { name: string; count: number }[] }) {
    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-muted-foreground"/>
                    Activity per Control
                </CardTitle>
            </CardHeader>
            <CardContent>
                {data.length === 0 ? (
                    <div className="h-72 flex items-center justify-center border border-dashed rounded-lg bg-muted/20">
                        <div className="text-center space-y-2">
                            <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto"/>
                            <p className="text-sm text-muted-foreground">No activity data</p>
                        </div>
                    </div>
                ) : (
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data} margin={{top: 5, right: 20, left: 0, bottom: 5}}>
                                <CartesianGrid strokeDasharray="3 3" className="opacity-30"/>
                                <XAxis
                                    dataKey="name"
                                    tick={{fontSize: 12}}
                                    tickLine={false}
                                    axisLine={{stroke: 'hsl(var(--border))'}}
                                />
                                <YAxis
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
                                <Bar
                                    dataKey="count"
                                    fill="hsl(var(--primary))"
                                    radius={[4, 4, 0, 0]}
                                    className="opacity-80 hover:opacity-100 transition-opacity"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}