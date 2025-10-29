import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Activity} from 'lucide-react';

export function RecentActivityCard({rows}: {
    rows: { id?: number; time: string; action: string; user: string; control: string }[]
}) {
    return (
        <Card className="w-full h-full flex flex-col">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Activity className="h-5 w-5 text-muted-foreground"/>
                    Recente Wijzigingen
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0">
                <div className="rounded-lg border mx-6 mb-6 flex-1 flex flex-col">
                    <div className="overflow-auto flex-1 custom-scrollbar max-h-96">
                        <table className="w-full text-sm">
                            <thead className="sticky top-0 bg-muted/50 backdrop-blur-sm z-10">
                            <tr className="border-b">
                                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">Tijd</th>
                                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">Actie</th>
                                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">Gebruiker</th>
                                <th className="text-left p-3 font-medium text-muted-foreground text-xs uppercase tracking-wide">Apparaat</th>
                            </tr>
                            </thead>
                            <tbody>
                            {rows.map((row, index) => (
                                <tr
                                    key={String(row.id) + row.time}
                                    className={`border-b last:border-b-0 hover:bg-accent/50 transition-colors ${
                                        index % 2 === 0 ? 'bg-background' : 'bg-muted/20'
                                    }`}
                                >
                                    <td className="p-3 align-top font-mono text-xs text-muted-foreground">{row.time}</td>
                                    <td className="p-3 align-top">{row.action}</td>
                                    <td className="p-3 align-top font-medium">{row.user}</td>
                                    <td className="p-3 align-top">
                                            <span
                                                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                                                {row.control}
                                            </span>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                {rows.length === 0 && (
                    <div
                        className="h-32 flex items-center justify-center border border-dashed rounded-lg bg-muted/20 mx-6 mb-6">
                        <div className="text-center space-y-2">
                            <Activity className="h-6 w-6 text-muted-foreground mx-auto"/>
                            <p className="text-sm text-muted-foreground">Geen recente activiteit</p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}