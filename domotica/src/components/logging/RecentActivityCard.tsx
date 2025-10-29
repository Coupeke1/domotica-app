import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Activity} from 'lucide-react';
import {ScrollArea} from "@radix-ui/react-scroll-area";
import {Badge} from "@/components/ui/badge.tsx";

export function RecentActivityCard({rows}: {
    rows: { id?: number; time: string; action: string; user: string; control: string }[]
}) {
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
                            <div className="p-1">
                                <table className="w-full text-sm">
                                    <thead className="sticky top-0 bg-muted z-10">
                                    <tr className="border-b">
                                        <th className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider whitespace-nowrap">Tijd</th>
                                        <th className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Actie</th>
                                        <th className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Gebruiker</th>
                                        <th className="text-left p-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Apparaat</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {rows.map((row, index) => (
                                        <tr
                                            key={String(row.id) + row.time}
                                            className={`border-b last:border-b-0 hover:bg-accent transition-colors ${
                                                index % 2 === 0 ? 'bg-background' : 'bg-muted/30'
                                            }`}
                                        >
                                            <td className="p-3 font-mono text-xs text-muted-foreground whitespace-nowrap">{row.time}</td>
                                            <td className="p-3 font-medium break-words max-w-[200px]">{row.action}</td>
                                            <td className="p-3 font-medium break-words">{row.user}</td>
                                            <td className="p-3">
                                                <Badge variant="secondary" className="whitespace-nowrap">
                                                    {row.control}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </ScrollArea>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
