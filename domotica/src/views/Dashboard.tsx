import {useQuery} from '@tanstack/react-query';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Skeleton} from '@/components/ui/skeleton';
import {useAuth} from '../contexts/AuthContext';
import {Activity, Building, Layers, Lightbulb, Lock, Thermometer, Users} from 'lucide-react';

// Mock API functions
const fetchDashboardStats = async () => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
        activeDevices: {current: 24, total: 28},
        averageTemperature: 21,
        lightsOn: 12,
        doorsOpen: 3,
    };
};

const fetchAdminStats = async () => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return {
        totalUsers: 8,
        floors: 3,
        rooms: 15,
        devices: 28,
    };
};

const fetchRecentActivity = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return [
        {time: '14:23', action: 'Woonkamer verlichting ingeschakeld', user: 'Jan Peters'},
        {time: '14:15', action: 'Slaapkamer temperatuur verhoogd naar 22°C', user: 'Maria van der Berg'},
        {time: '13:45', action: 'Voordeur geopend', user: 'Jan Peters'},
        {time: '13:30', action: 'Muziek scène "Ontspanning" geactiveerd', user: 'Jan Peters'},
    ];
};

const fetchActiveScenes = async () => {
    await new Promise(resolve => setTimeout(resolve, 700));
    return [
        {name: 'Thuis', rooms: ['Woonkamer', 'Keuken'], active: true},
        {name: 'Avond', rooms: ['Woonkamer', 'Slaapkamer'], active: false},
        {name: 'Weg', rooms: ['Alle ruimten'], active: false},
    ];
};

export const Dashboard = () => {
    const {user} = useAuth();
    const isAdmin = user?.role === 'admin';

    const {data: dashboardStats, isLoading: isLoadingStats} = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: fetchDashboardStats,
    });

    const {data: adminStats, isLoading: isLoadingAdminStats} = useQuery({
        queryKey: ['admin-stats'],
        queryFn: fetchAdminStats,
        enabled: isAdmin,
    });

    const {data: recentActivity, isLoading: isLoadingActivity} = useQuery({
        queryKey: ['recent-activity'],
        queryFn: fetchRecentActivity,
    });

    const {data: activeScenes, isLoading: isLoadingScenes} = useQuery({
        queryKey: ['active-scenes'],
        queryFn: fetchActiveScenes,
    });

    return (
        <div className="p-4 lg:p-6 space-y-6">
            <div>
                <h2>Dashboard</h2>
                <p className="text-muted-foreground">Overzicht van uw domotica systeem</p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {isLoadingStats ? (
                    [...Array(4)].map((_, i) => (
                        <Card key={i}>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <Skeleton className="w-5 h-5"/>
                                    <div className="space-y-1">
                                        <Skeleton className="h-3 w-16"/>
                                        <Skeleton className="h-6 w-12"/>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                ) : dashboardStats ? (
                    [
                        {
                            label: 'Actieve apparaten',
                            value: `${dashboardStats.activeDevices.current}/${dashboardStats.activeDevices.total}`,
                            icon: Activity,
                            color: 'text-green-600'
                        },
                        {
                            label: 'Temperatuur gem.',
                            value: `${dashboardStats.averageTemperature}°C`,
                            icon: Thermometer,
                            color: 'text-blue-600'
                        },
                        {
                            label: 'Verlichting aan',
                            value: dashboardStats.lightsOn.toString(),
                            icon: Lightbulb,
                            color: 'text-yellow-600'
                        },
                        {
                            label: 'Deuren open',
                            value: dashboardStats.doorsOpen.toString(),
                            icon: Lock,
                            color: 'text-red-600'
                        },
                    ].map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <Card key={index}>
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-3">
                                        <Icon className={`w-5 h-5 ${stat.color}`}/>
                                        <div>
                                            <p className="text-sm text-muted-foreground">{stat.label}</p>
                                            <p className="text-2xl font-semibold">{stat.value}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })
                ) : (
                    [...Array(4)].map((_, i) => (
                        <Card key={i}>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 bg-gray-200 rounded"/>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Geen data</p>
                                        <p className="text-2xl font-semibold">-</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Admin Stats */}
            {isAdmin && (
                <div>
                    <h3>Beheer Overzicht</h3>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                        {isLoadingAdminStats ? (
                            [...Array(4)].map((_, i) => (
                                <Card key={i}>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-3">
                                            <Skeleton className="w-5 h-5"/>
                                            <div className="space-y-1">
                                                <Skeleton className="h-3 w-16"/>
                                                <Skeleton className="h-6 w-8"/>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        ) : adminStats ? (
                            [
                                {label: 'Totaal gebruikers', value: adminStats.totalUsers.toString(), icon: Users},
                                {label: 'Verdiepingen', value: adminStats.floors.toString(), icon: Layers},
                                {label: 'Ruimten', value: adminStats.rooms.toString(), icon: Building},
                                {label: 'Apparaten', value: adminStats.devices.toString(), icon: Activity},
                            ].map((stat, index) => {
                                const Icon = stat.icon;
                                return (
                                    <Card key={index}>
                                        <CardContent className="p-4">
                                            <div className="flex items-center gap-3">
                                                <Icon className="w-5 h-5 text-blue-600"/>
                                                <div>
                                                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                                                    <p className="text-2xl font-semibold">{stat.value}</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })
                        ) : (
                            [...Array(4)].map((_, i) => (
                                <Card key={i}>
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-5 h-5 bg-gray-200 rounded"/>
                                            <div>
                                                <p className="text-sm text-muted-foreground">Geen data</p>
                                                <p className="text-2xl font-semibold">-</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Active Scenes */}
                <Card>
                    <CardHeader>
                        <CardTitle>Actieve Scènes</CardTitle>
                        <CardDescription>Huidige scène-instellingen</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoadingScenes ? (
                            <div className="space-y-3">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="space-y-1">
                                            <Skeleton className="h-4 w-16"/>
                                            <Skeleton className="h-3 w-24"/>
                                        </div>
                                        <Skeleton className="h-5 w-12"/>
                                    </div>
                                ))}
                            </div>
                        ) : activeScenes && activeScenes.length > 0 ? (
                            <div className="space-y-3">
                                {activeScenes.map((scene, index) => (
                                    <div key={index}
                                         className="flex items-center justify-between p-3 border rounded-lg">
                                        <div>
                                            <p className="font-medium">{scene.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {scene.rooms.join(', ')}
                                            </p>
                                        </div>
                                        <Badge variant={scene.active ? "default" : "secondary"}>
                                            {scene.active ? 'Actief' : 'Inactief'}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted-foreground text-center py-4">Geen scènes beschikbaar</p>
                        )}
                        <Button variant="outline" className="w-full mt-4">
                            Alle scènes beheren
                        </Button>
                    </CardContent>
                </Card>

                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <CardTitle>Recente Activiteit</CardTitle>
                        <CardDescription>Laatste wijzigingen in het systeem</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoadingActivity ? (
                            <div className="space-y-3">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="flex items-start gap-3 p-3 border rounded-lg">
                                        <Skeleton className="w-2 h-2 rounded-full mt-2"/>
                                        <div className="flex-1 space-y-2">
                                            <Skeleton className="h-4 w-full"/>
                                            <div className="flex gap-2">
                                                <Skeleton className="h-3 w-12"/>
                                                <Skeleton className="h-3 w-20"/>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : recentActivity && recentActivity.length > 0 ? (
                            <div className="space-y-3">
                                {recentActivity.map((activity, index) => (
                                    <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"/>
                                        <div className="flex-1">
                                            <p className="text-sm">{activity.action}</p>
                                            <div className="flex gap-2 mt-1">
                                                <Badge variant="outline" className="text-xs">
                                                    {activity.time}
                                                </Badge>
                                                <span className="text-xs text-muted-foreground">
                                                    door {activity.user}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-muted-foreground text-center py-4">Geen recente activiteit</p>
                        )}
                        <Button variant="outline" className="w-full mt-4">
                            Volledige geschiedenis
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};