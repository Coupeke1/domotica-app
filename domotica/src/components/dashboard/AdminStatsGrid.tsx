import {Activity, Building, Layers, Users} from "lucide-react";
import {StatCard} from "./StatCard";

interface AdminStats {
    totalUsers: number;
    floors: number;
    rooms: number;
    devices: number;
}

interface AdminStatsGridProps {
    stats?: AdminStats;
    isLoading?: boolean;
}

export const AdminStatsGrid = ({stats, isLoading}: AdminStatsGridProps) => {
    const items = [
        {label: "Totaal gebruikers", value: stats?.totalUsers.toString() ?? "-", icon: Users},
        {label: "Verdiepingen", value: stats?.floors.toString() ?? "-", icon: Layers},
        {label: "Ruimten", value: stats?.rooms.toString() ?? "-", icon: Building},
        {label: "Apparaten", value: stats?.devices.toString() ?? "-", icon: Activity},
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {items.map((item, i) => (
                <StatCard key={i} {...item} isLoading={isLoading}/>
            ))}
        </div>
    );
};
