import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Lightbulb} from 'lucide-react';

export function TopLightsCard({items}: { items: { id: number; name: string; count: number }[] }) {
    return (
        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-amber-500/10">
                        <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-400"/>
                    </div>
                    Most Switched Lights
                </CardTitle>
                <CardDescription>Top {items.length} meest gebruikte lampen</CardDescription>
            </CardHeader>
            <CardContent>
                {items.length === 0 ? (
                    <div
                        className="h-32 flex items-center justify-center border-2 border-dashed rounded-xl bg-muted/20">
                        <div className="text-center space-y-2">
                            <Lightbulb className="h-6 w-6 text-muted-foreground mx-auto opacity-50"/>
                            <p className="text-sm text-muted-foreground">No light logs found</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        {items.map((item, index) => (
                            <div key={item.id}
                                 className="group flex items-center justify-between p-3 rounded-xl border bg-card hover:bg-accent/50 transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5">
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`flex h-8 w-8 items-center justify-center rounded-full font-bold text-xs transition-all duration-200 group-hover:scale-110 shrink-0 ${
                                            index === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-md' :
                                                index === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-500 text-white shadow-sm' :
                                                    index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-sm' :
                                                        'bg-primary/10 text-primary'
                                        }`}>
                                        {index + 1}
                                    </div>
                                    <span className="font-medium text-sm">{item.name}</span>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-lg text-primary">{item.count}</div>
                                    <div className="text-xs text-muted-foreground">switches</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}