import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';
import type {Control} from '@/types';
import {useLoggingFilters} from "@/hooks/logging/useLoggingFilters.ts";
import {Filter, RotateCcw} from 'lucide-react';

export function FiltersPanel({controls}: { controls: Control[] }) {
    const {search, controlId, controlType, from, to, set, reset} = useLoggingFilters();

    return (
        <Card className="w-full flex flex-col h-full max-h-[640px]">
            <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Filter className="h-5 w-5 text-muted-foreground"/>
                    Filters
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4 overflow-auto flex-1">
                {/* Zoekveld */}
                <div className="space-y-2">
                    <label className="text-sm font-medium">Zoeken</label>
                    <Input
                        value={search ?? ''}
                        onChange={(e) => set({search: e.target.value})}
                        placeholder="Actie, gebruiker, apparaat..."
                        className="w-full"
                    />
                </div>

                {/* Apparaat & Type */}
                <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Apparaat</label>
                        <Select
                            value={controlId ? controlId.toString() : "all"}
                            onValueChange={(value) =>
                                set({controlId: value === "all" ? null : Number(value)})
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Alle apparaten"/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Alle</SelectItem>
                                {controls.map((c) => (
                                    <SelectItem key={c.id} value={c.id.toString()}>
                                        {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Type</label>
                        <Select
                            value={controlType || "all"}
                            onValueChange={(value) =>
                                set({controlType: value === "all" ? null : value})
                            }
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Alle types"/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Alle</SelectItem>
                                <SelectItem value="light">Licht</SelectItem>
                                <SelectItem value="heating">Verwarming</SelectItem>
                                <SelectItem value="audio">Audio</SelectItem>
                                <SelectItem value="doorlock">Deurslot</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Vanaf & Tot (flexibel layout) */}
                <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[220px] space-y-2">
                        <label className="text-sm font-medium">Vanaf</label>
                        <Input
                            type="datetime-local"
                            value={from ?? ''}
                            onChange={(e) => set({from: e.target.value || null})}
                            className="w-full"
                        />
                    </div>

                    <div className="flex-1 min-w-[220px] space-y-2">
                        <label className="text-sm font-medium">Tot</label>
                        <Input
                            type="datetime-local"
                            value={to ?? ''}
                            onChange={(e) => set({to: e.target.value || null})}
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Resetknop */}
                <div className="flex justify-end pt-2">
                    <Button
                        variant="outline"
                        onClick={reset}
                        className="gap-2"
                    >
                        <RotateCcw className="h-4 w-4"/>
                        Filters resetten
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
