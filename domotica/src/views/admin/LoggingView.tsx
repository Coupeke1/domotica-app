import {useMemo, useState} from "react";
import {Button} from "@/components/ui/button";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {Card, CardContent} from "@/components/ui/card";
import {useControls, useLogs} from "@/hooks/logging/useLogging";
import {useLoggingFilters} from "@/hooks/logging/useLoggingFilters";
import {FiltersPanel} from "@/components/logging/FiltersPanel";
import {TopLightsCard} from "@/components/logging/TopLightsCard";
import {TempChartCard} from "@/components/logging/TempChartCard";
import {RecentActivityCard} from "@/components/logging/RecentActivityCard";
import {ActivityBarCard} from "@/components/logging/ActivityBarCard";
import {Activity as ActivityIcon, BarChart3, RefreshCw, Sliders, TrendingUp} from "lucide-react";
import {
    ActivityBarCardSkeleton,
    FiltersPanelSkeleton,
    RecentActivityCardSkeleton,
    TempChartCardSkeleton,
    TopLightsCardSkeleton,
} from "@/components/logging/Skeletons";
import {
    applyFilters,
    countActiveFilters,
    getActivityBarData,
    getRecentActivity,
    getTemperatureSeries,
    getTopSwitchedLights,
} from "@/helpers/loggingUtils";

function FilterSummary({count}: { count: number }) {
    return (
        <div
            className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">
            <Sliders className="h-4 w-4"/>
            <span>{count} filters</span>
        </div>
    );
}

export const LoggingViewPage = () => {
    const {data: logs = [], isLoading: logsLoading, isFetching: logsFetching, refetch: refetchLogs} = useLogs();
    const {data: controls = [], isLoading: controlsLoading} = useControls();
    const filters = useLoggingFilters();
    const [isSpinning, setIsSpinning] = useState(false);

    async function handleRefresh() {
        setIsSpinning(true);
        await refetchLogs();
        setTimeout(() => setIsSpinning(false), 700);
    }

    const filteredLogs = useMemo(
        () => applyFilters(logs, controls, filters),
        [logs, controls, filters.search, filters.controlId, filters.controlType, filters.from, filters.to]
    );

    const topSwitchedLights = useMemo(() => getTopSwitchedLights(filteredLogs, controls), [filteredLogs, controls]);
    const temperatureSeries = useMemo(() => getTemperatureSeries(filteredLogs), [filteredLogs]);
    const recentActivity = useMemo(() => getRecentActivity(filteredLogs, controls), [filteredLogs, controls]);
    const activityBarData = useMemo(() => getActivityBarData(filteredLogs, controls), [filteredLogs, controls]);
    const activeFilterCount = countActiveFilters(filters);

    const loading = logsLoading || controlsLoading;

    return (
        <div className="space-y-6 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-4">
                    <div className="flex items-center justify-between pb-4 border-b border-border/60">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Logging & Wijzigingen</h1>
                            <p className="text-muted-foreground mt-1">Overzicht van alle activiteiten en
                                temperatuurmetingen</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <FilterSummary count={activeFilterCount}/>
                            <Button
                                onClick={handleRefresh}
                                disabled={loading}
                                variant="outline"
                                className="gap-2"
                            >
                                <RefreshCw className={`h-4 w-4 ${(logsFetching || isSpinning) ? "animate-spin" : ""}`}/>
                                Vernieuwen
                            </Button>
                        </div>
                    </div>
                </div>

                <aside className="lg:col-span-1">
                    <Card className="p-0">
                        <div className="p-4">
                            {loading ? <FiltersPanelSkeleton/> : <FiltersPanel controls={controls}/>}
                        </div>
                    </Card>
                </aside>

                <main className="lg:col-span-3">
                    <Card className="rounded-2xl shadow-md">
                        <CardContent className="p-6">
                            <Tabs defaultValue="overview" className="space-y-6">
                                <TabsList className="grid w-full max-w-md grid-cols-3">
                                    <TabsTrigger value="overview" className="gap-2">
                                        <TrendingUp className="h-4 w-4"/> Overzicht
                                    </TabsTrigger>
                                    <TabsTrigger value="activity" className="gap-2">
                                        <ActivityIcon className="h-4 w-4"/> Activiteit
                                    </TabsTrigger>
                                    <TabsTrigger value="stats" className="gap-2">
                                        <BarChart3 className="h-4 w-4"/> Statistieken
                                    </TabsTrigger>
                                </TabsList>

                                <TabsContent value="overview" className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                        <div className="lg:col-span-1">
                                            {loading ? <TopLightsCardSkeleton/> :
                                                <TopLightsCard items={topSwitchedLights.slice(0,3)}/>}
                                        </div>
                                        <div className="lg:col-span-2">
                                            {loading ? <TempChartCardSkeleton/> :
                                                <TempChartCard series={temperatureSeries}/>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div className="min-h-96">
                                            {loading ? <RecentActivityCardSkeleton/> :
                                                <RecentActivityCard rows={recentActivity.slice(0, 5)}/>}
                                        </div>
                                        <div className="min-h-96">
                                            {loading ? <ActivityBarCardSkeleton/> :
                                                <ActivityBarCard data={activityBarData}/>}
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="activity" className="space-y-6">
                                    {loading ? <RecentActivityCardSkeleton/> :
                                        <RecentActivityCard rows={recentActivity}/>}
                                </TabsContent>

                                <TabsContent value="stats" className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div>{loading ? <TopLightsCardSkeleton/> :
                                            <TopLightsCard items={topSwitchedLights}/>}</div>
                                        <div>{loading ? <ActivityBarCardSkeleton/> :
                                            <ActivityBarCard data={activityBarData}/>}</div>
                                    </div>

                                    <div>{loading ? <TempChartCardSkeleton/> :
                                        <TempChartCard series={temperatureSeries}/>}</div>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </main>
            </div>
        </div>
    );
};
