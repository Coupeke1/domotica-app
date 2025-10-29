import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Activity} from 'lucide-react';
import {ScrollArea} from "@radix-ui/react-scroll-area";
import {Badge} from "@/components/ui/badge.tsx";

export function RecentActivityCard({rows}: {
    rows: { id?: number; time: string; action: string; user: string; control: string }[]
}) {
    return (
        <Card className="w-full h-full flex flex-col shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-green-500/10">
                        <Activity className="h-4 w-4 text-green-600 dark:text-green-400"/>
                    </div>
                    <span className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                        Recente Wijzigingen
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col px-6 pb-6">
                {rows.length === 0 ? (
                    <div
                        className="h-32 flex items-center justify-center border-2 border-dashed rounded-xl bg-gradient-to-br from-muted/20 to-muted/5">
                        <div className="text-center space-y-2">
                            <Activity className="h-6 w-6 text-muted-foreground mx-auto opacity-50"/>
                            <p className="text-sm text-muted-foreground font-medium">Geen recente activiteit</p>
                        </div>
                    </div>
                ) : (
                    <div
                        className="rounded-xl border flex-1 flex flex-col overflow-hidden bg-gradient-to-br from-muted/5 to-transparent">
                        <ScrollArea className="h-96">
                            <table className="w-full text-sm">
                                <thead className="sticky top-0 bg-muted/80 backdrop-blur-sm z-10 border-b">
                                <tr>
                                    <th className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Tijd</th>
                                    <th className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Actie</th>
                                    <th className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Gebruiker</th>
                                    <th className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Apparaat</th>
                                </tr>
                                </thead>
                                <tbody>
                                {rows.map((row, index) => (
                                    <tr
                                        key={String(row.id) + row.time}
                                        className={`border-b last:border-b-0 hover:bg-accent/50 transition-all duration-150 hover:-translate-y-0.5 ${
                                            index % 2 === 0 ? 'bg-background' : 'bg-muted/10'
                                        }`}
                                    >
                                        <td className="p-3 align-top font-mono text-xs text-muted-foreground">{row.time}</td>
                                        <td className="p-3 align-top font-medium">{row.action}</td>
                                        <td className="p-3 align-top font-medium text-foreground/90">{row.user}</td>
                                        <td className="p-3 align-top">
                                            <Badge
                                                variant="outline"
                                                className="bg-primary/15 text-primary border-primary/20">
                                                {row.control}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </ScrollArea>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}