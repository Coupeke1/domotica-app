import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {useAuth} from "@/contexts/AuthContext";
import {
    useActiveScenes,
    useAdminStats,
    useDashboardStats,
    useRecentActivity
} from "@/hooks/dashboard/useDashboardStats";
import {Building, Cpu, Layers, Sun, Thermometer, Unlock, Users} from "lucide-react";
import {AnimatePresence, motion, type Transition} from "framer-motion";

import {StatCard} from "@/components/dashboard/StatCard";
import {ActiveScenesCard} from "@/components/dashboard/ActiveSceneCard";
import {RecentActivityCard} from "@/components/dashboard/RecentActivityCard";
import {StatSkeleton} from "@/components/dashboard/StatSkeleton";

export const Dashboard = () => {
    const {user} = useAuth();
    const isAdmin = user?.role === "admin";

    const {data: dashboardStats, isLoading: isLoadingStats} = useDashboardStats();
    const {data: adminStats, isLoading: isLoadingAdminStats} = useAdminStats(isAdmin);
    const {data: recentActivity, isLoading: isLoadingActivity} = useRecentActivity();
    const {data: activeScenes, isLoading: isLoadingScenes} = useActiveScenes();

    const overviewItems = [
        {
            label: "Actieve apparaten",
            value: dashboardStats ? `${dashboardStats.activeDevices.current}/${dashboardStats.activeDevices.total}` : "-",
            icon: Cpu,
            color: "text-emerald-600",
        },
        {
            label: "Temperatuur gem.",
            value: dashboardStats ? `${dashboardStats.averageTemperature}°C` : "-",
            icon: Thermometer,
            color: "text-sky-600",
        },
        {
            label: "Verlichting aan",
            value: dashboardStats ? dashboardStats.lightsOn.toString() : "-",
            icon: Sun,
            color: "text-amber-500",
        },
        {
            label: "Deuren open",
            value: dashboardStats ? dashboardStats.doorsOpen.toString() : "-",
            icon: Unlock,
            color: "text-rose-600",
        },
    ];

    const adminItems = [
        {
            label: "Totaal gebruikers",
            value: adminStats ? adminStats.totalUsers.toString() : "-",
            icon: Users,
            color: "text-indigo-600",
        },
        {
            label: "Verdiepingen",
            value: adminStats ? adminStats.floors.toString() : "-",
            icon: Layers,
            color: "text-violet-600",
        },
        {
            label: "Ruimten",
            value: adminStats ? adminStats.rooms.toString() : "-",
            icon: Building,
            color: "text-cyan-600",
        },
        {
            label: "Apparaten",
            value: adminStats ? adminStats.devices.toString() : "-",
            icon: Cpu,
            color: "text-emerald-600",
        },
    ];

    const smoothTransition: Transition = {
        duration: 0.45,
        ease: [0.25, 0.1, 0.25, 1] as any,
    };

    const containerVariants = {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: 0.08,
                delayChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: {opacity: 0, x: -20},
        visible: {opacity: 1, x: 0, transition: smoothTransition},
    };

    return (
        <div className="p-4 lg:p-6 space-y-2">
            <motion.div initial={{opacity: 0, y: -8}} animate={{opacity: 1, y: 0}} transition={smoothTransition}>
                <h2 className="text-lg font-semibold">Dashboard</h2>
                <p className="text-muted-foreground mb-2">Overzicht van uw domotica systeem</p>
            </motion.div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="mb-4">
                    <TabsTrigger value="overview">Overzicht</TabsTrigger>
                    {isAdmin && <TabsTrigger value="admin">Beheer</TabsTrigger>}
                </TabsList>

                <TabsContent value="overview">
                    <div className="space-y-2">
                        <h3 className="text-lg font-semibold">Overzicht</h3>
                        <p className="text-muted-foreground mb-2">Statistieken voor uw gebouw</p>

                        <motion.div
                            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            transition={smoothTransition}
                        >
                            <AnimatePresence>
                                {isLoadingStats
                                    ? Array.from({length: 4}).map((_, i) => (
                                        <motion.div key={`skeleton-${i}`} variants={itemVariants}>
                                            <StatSkeleton/>
                                        </motion.div>
                                    ))
                                    : overviewItems.map((item) => (
                                        <motion.div key={item.label} variants={itemVariants}>
                                            <StatCard {...item} />
                                        </motion.div>
                                    ))}
                            </AnimatePresence>
                        </motion.div>
                    </div>
                </TabsContent>

                {/* ADMIN TAB */}
                {isAdmin && (
                    <TabsContent value="admin">
                        <div className="space-y-2">
                            <h3 className="text-lg font-semibold">Beheer Overzicht</h3>
                            <p className="text-muted-foreground mb-2">Statistieken voor systeembeheer</p>

                            <motion.div
                                className="grid grid-cols-2 lg:grid-cols-4 gap-4"
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                transition={smoothTransition}
                            >
                                <AnimatePresence>
                                    {isLoadingAdminStats
                                        ? Array.from({length: 4}).map((_, i) => (
                                            <motion.div key={`admin-skeleton-${i}`} variants={itemVariants}>
                                                <StatSkeleton/>
                                            </motion.div>
                                        ))
                                        : adminItems.map((item) => (
                                            <motion.div key={item.label} variants={itemVariants}>
                                                <StatCard {...item} />
                                            </motion.div>
                                        ))}
                                </AnimatePresence>
                            </motion.div>
                        </div>
                    </TabsContent>
                )}
            </Tabs>

            <motion.div
                layout
                className="grid grid-cols-1 lg:grid-cols-2 gap-6"
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                transition={{delay: 0.2, ...smoothTransition}}
            >
                <ActiveScenesCard scenes={activeScenes} isLoading={isLoadingScenes}/>
                <RecentActivityCard activities={recentActivity} isLoading={isLoadingActivity}/>
            </motion.div>
        </div>
    );
}