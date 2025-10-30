import type {Control, Log} from "@/types";
import type {LoggingFilters} from "@/hooks/logging/useLoggingFilters";

export function applyFilters(logs: Log[], controls: Control[], filters: LoggingFilters): Log[] {
    return logs.filter((l) => {
        if (filters.controlId && l.controlId !== filters.controlId) return false;
        if (filters.controlType) {
            const c = controls.find((x: Control) => x.id === l.controlId);
            if (!c || c.type !== filters.controlType) return false;
        }
        if (filters.search) {
            const s = filters.search.toLowerCase();
            if (
                !String(l.action).toLowerCase().includes(s) &&
                !String(l.user).toLowerCase().includes(s)
            ) {
                return false;
            }
        }
        if (filters.from && new Date(l.timestamp) < new Date(filters.from)) return false;
        return !(filters.to && new Date(l.timestamp) > new Date(filters.to));

    });
}

export function countActiveFilters(filters: LoggingFilters): number {
    return ["search", "controlId", "controlType", "from", "to"].reduce(
        (acc, key) => (filters[key as keyof LoggingFilters] ? acc + 1 : acc),
        0
    );
}

export function getTopSwitchedLights(filteredLogs: Log[], controls: Control[]) {
    const counts = new Map<number, number>();
    for (const log of filteredLogs) {
        const c = controls.find((x: Control) => x.id === log.controlId);
        if (!c || c.type !== "light") continue;
        counts.set(log.controlId, (counts.get(log.controlId) ?? 0) + 1);
    }
    const arr = Array.from(counts.entries()).map(([id, count]) => ({
        id,
        name: controls.find((c) => c.id === id)?.name ?? `#${id}`,
        count,
    }));
    arr.sort((a, b) => b.count - a.count);
    return arr.slice(0, 8);
}

export function getTemperatureSeries(filteredLogs: Log[]) {
    const map = new Map<string, { sum: number; count: number }>();
    for (const log of filteredLogs) {
        const maybe =
            (log.newValue && (log.newValue as any).temperature) ??
            (log.oldValue && (log.oldValue as any).temperature) ??
            null;
        if (maybe == null) continue;
        const date = new Date(log.timestamp);
        const hourKey = date.toISOString().slice(0, 13) + ":00";
        const num = Number(maybe);
        if (Number.isNaN(num)) continue;
        const entry = map.get(hourKey) ?? { sum: 0, count: 0 };
        entry.sum += num;
        entry.count += 1;
        map.set(hourKey, entry);
    }
    const out = Array.from(map.entries()).map(([k, v]) => ({
        time: k,
        temperature: Math.round((v.sum / v.count) * 10) / 10,
    }));
    out.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
    return out;
}

export function getRecentActivity(filteredLogs: Log[], controls: Control[]) {
    return filteredLogs.slice(0, 50).reverse().map((l: Log) => ({
        id: l.id,
        time: new Date(l.timestamp).toLocaleString("nl-NL"),
        action: l.action,
        user: l.user,
        control: controls.find((c) => c.id === l.controlId)?.name ?? `#${l.controlId}`,
    }));
}

export function getActivityBarData(filteredLogs: Log[], controls: Control[]) {
    const counts = new Map<string, number>();
    for (const log of filteredLogs) {
        const controlName = controls.find((c) => c.id === log.controlId)?.name ?? `#${log.controlId}`;
        counts.set(controlName, (counts.get(controlName) ?? 0) + 1);
    }
    return Array.from(counts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);
}
