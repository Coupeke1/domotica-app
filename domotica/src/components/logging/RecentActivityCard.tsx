import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Activity} from 'lucide-react';
import {ScrollArea} from '@/components/ui/scroll-area';
import {Badge} from "@/components/ui/badge";
import {Avatar, AvatarFallback} from '@/components/ui/avatar';

export function RecentActivityCard({rows}: {
    rows: { id?: number; time: string; action: string; user: string; control: string }[]
}) {
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    return (
        <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-green-500/10">
                        <Activity className="h-4 w-4 text-green-600 dark:text-green-400"/>
                    </div>
                    Recente Wijzigingen
                </CardTitle>
                <CardDescription>Laatste {rows.length} activiteiten</CardDescription>
            </CardHeader>
            <CardContent>
                {rows.length === 0 ? (
                    <div
                        className="h-64 flex items-center justify-center border-2 border-dashed rounded-xl bg-muted/20">
                        <div className="text-center space-y-2">
                            <Activity className="h-6 w-6 text-muted-foreground mx-auto opacity-50"/>
                            <p className="text-sm text-muted-foreground">Geen recente activiteit</p>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-lg border">
                        <ScrollArea className="h-[400px]">
                            <div className="p-4 space-y-4">
                                {rows.map((row) => (
                                    <div
                                        key={String(row.id) + row.time}
                                        className="flex items-start gap-4 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-all duration-200 group"
                                    >
                                        <Avatar className="h-8 w-8 border">
                                            <AvatarFallback className="text-xs">
                                                {getInitials(row.user)}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div className="flex-1 space-y-1.5 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-sm">{row.user}</span>
                                                {row.control && row.control !== "#0" && (
                                                    <Badge variant="secondary" className="text-xs">
                                                        {row.control}
                                                    </Badge>
                                                )}
                                                <span className="text-xs text-muted-foreground font-mono ml-auto">
                                                    {row.time}
                                                </span>
                                            </div>
                                            <p className="text-sm text-foreground leading-relaxed">
                                                {row.action}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}