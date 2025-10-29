import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Lightbulb} from 'lucide-react';

export function TopLightsCard({items}: { items: { id: number; name: string; count: number }[] }) {
    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-muted-foreground"/>
                    Most Switched Lights
                </CardTitle>
            </CardHeader>
            <CardContent>
                {items.length === 0 ? (
                    <div className="h-32 flex items-center justify-center border border-dashed rounded-lg bg-muted/20">
                        <div className="text-center space-y-2">
                            <Lightbulb className="h-6 w-6 text-muted-foreground mx-auto"/>
                            <p className="text-sm text-muted-foreground">No light logs found</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {items.map((item, index) => (
                            <div key={item.id}
                                 className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                                        {index + 1}
                                    </div>
                                    <span className="font-medium text-sm">{item.name}</span>
                                </div>
                                <div className="text-right">
                                    <span className="font-bold text-lg text-primary">{item.count}</span>
                                    <span className="text-xs text-muted-foreground block">switches</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}