import {useMemo} from 'react';
import {Button} from '@/components/ui/button';
import {useControls, useLogs} from '@/hooks/logging/useLogging';
import {type LoggingFilters, useLoggingFilters} from '@/hooks/logging/useLoggingFilters';
import type {Control, Log} from '@/types';
import {FiltersPanel} from "@/components/logging/FiltersPanel.tsx";
import {TopLightsCard} from "@/components/logging/TopLightsCard.tsx";
import {TempChartCard} from "@/components/logging/TempChartCard.tsx";
import {RecentActivityCard} from "@/components/logging/RecentActivityCard.tsx";
import {ActivityBarCard} from "@/components/logging/ActivityBarCard.tsx";
import {RefreshCw} from 'lucide-react';
import {
    ActivityBarCardSkeleton,
    FiltersPanelSkeleton,
    RecentActivityCardSkeleton,
    TempChartCardSkeleton,
    TopLightsCardSkeleton
} from "@/components/logging/Skeletons.tsx";

function applyFilters(logs: Log[], controls: Control[], filters: LoggingFilters): Log[] {
    return logs.filter((l) => {
        if (filters.controlId && l.controlId !== filters.controlId) return false;
        if (filters.controlType) {
            const c = controls.find((x: Control) => x.id === l.controlId);
            if (!c || c.type !== filters.controlType) return false;
        }
        if (filters.search) {
            const s = filters.search.toLowerCase();
            if (!String(l.action).toLowerCase().includes(s) && !String(l.user).toLowerCase().includes(s)) return false;
        }
        if (filters.from) {
            if (new Date(l.timestamp) < new Date(filters.from)) return false;
        }
        if (filters.to) {
            if (new Date(l.timestamp) > new Date(filters.to)) return false;
        }
        return true;
    });
}

export const LoggingViewPage = () => {
    const {data: logs = [], isLoading: logsLoading, refetch: refetchLogs} = useLogs();
    const {data: controls = [], isLoading: controlsLoading} = useControls();
    const filters = useLoggingFilters();

    const filteredLogs = useMemo(
        () => applyFilters(logs, controls, filters),
        [logs, controls, filters.search, filters.controlId, filters.controlType, filters.from, filters.to]
    );

    const topSwitchedLights = useMemo(() => {
        const counts = new Map<number, number>();
        for (const log of filteredLogs) {
            const c = controls.find((x: Control) => x.id === log.controlId);
            if (!c) continue;
            if (c.type !== 'light') continue;
            counts.set(log.controlId, (counts.get(log.controlId) ?? 0) + 1);
        }
        const arr = Array.from(counts.entries()).map(([id, count]) => ({
            id,
            name: controls.find((c: Control) => c.id === id)?.name ?? `#${id}`,
            count,
        }));
        arr.sort((a, b) => b.count - a.count);
        return arr.slice(0, 8);
    }, [filteredLogs, controls]);

    const temperatureSeries = useMemo(() => {
        const map = new Map<string, { sum: number; count: number }>();
        for (const log of filteredLogs) {
            const maybe = (log.newValue && (log.newValue as any).temperature) ?? (log.oldValue && (log.oldValue as any).temperature) ?? null;
            if (maybe == null) continue;
            const date = new Date(log.timestamp);
            const hourKey = date.toISOString().slice(0, 13) + ':00';
            const num = Number(maybe);
            if (Number.isNaN(num)) continue;
            const entry = map.get(hourKey) ?? {sum: 0, count: 0};
            entry.sum += num;
            entry.count += 1;
            map.set(hourKey, entry);
        }
        const out = Array.from(map.entries()).map(([k, v]) => ({
            time: k,
            temperature: Math.round((v.sum / v.count) * 10) / 10
        }));
        out.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
        return out;
    }, [filteredLogs]);

    const recentActivity = useMemo(
        () =>
            filteredLogs.slice(0, 50).map((l: Log) => ({
                id: l.id,
                time: new Date(l.timestamp).toLocaleString('nl-NL'),
                action: l.action,
                user: l.user,
                control: controls.find((c: Control) => c.id === l.controlId)?.name ?? `#${l.controlId}`,
            })),
        [filteredLogs, controls]
    );

    const activityBarData = useMemo(() => {
        const counts = new Map<string, number>();
        for (const log of filteredLogs) {
            const controlName = controls.find((c: Control) => c.id === log.controlId)?.name ?? `#${log.controlId}`;
            counts.set(controlName, (counts.get(controlName) ?? 0) + 1);
        }
        return Array.from(counts.entries())
            .map(([name, count]) => ({name, count}))
            .sort((a, b) => b.count - a.count)
            .slice(0, 8);
    }, [filteredLogs, controls]);

    const loading = logsLoading || controlsLoading;

    return (
        <div className="space-y-6 p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Logging & Wijzigingen</h1>
                    <p className="text-muted-foreground mt-1">
                        Overzicht van alle activiteiten en temperatuurmetingen
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        onClick={() => refetchLogs()}
                        disabled={loading}
                        variant="outline"
                        className="gap-2"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}/>
                        Vernieuwen
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Filters Panel */}
                <div className="lg:col-span-1">
                    {loading ? (
                        <FiltersPanelSkeleton/>
                    ) : (
                        <FiltersPanel controls={controls}/>
                    )}
                </div>

                {/* Main Content Grid */}
                <div className="lg:col-span-3 grid grid-cols-1 lg:grid-cols-3 gap-6 auto-rows-min">
                    {/* Top Row - Charts */}
                    <div className="lg:col-span-1">
                        {loading ? (
                            <TopLightsCardSkeleton/>
                        ) : (
                            <TopLightsCard items={topSwitchedLights}/>
                        )}
                    </div>
                    <div className="lg:col-span-2">
                        {loading ? (
                            <TempChartCardSkeleton/>
                        ) : (
                            <TempChartCard series={temperatureSeries}/>
                        )}
                    </div>

                    {/* Bottom Row - Full Width */}
                    <div className="lg:col-span-3 grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="min-h-96">
                            {loading ? (
                                <RecentActivityCardSkeleton/>
                            ) : (
                                <RecentActivityCard rows={recentActivity}/>
                            )}
                        </div>
                        <div className="min-h-96">
                            {loading ? (
                                <ActivityBarCardSkeleton/>
                            ) : (
                                <ActivityBarCard data={activityBarData}/>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};