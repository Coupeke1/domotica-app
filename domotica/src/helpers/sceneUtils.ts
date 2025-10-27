import type {BaseScene} from "@/types";

export const getDeviceCount = (scene: BaseScene): number => {
    if (typeof scene.devices === "number") return scene.devices;
    if (Array.isArray(scene.devices)) return scene.devices.length;
    return Array.isArray(scene.controls) ? scene.controls.length : 0;
};

export const getRoomsDisplay = (scene: BaseScene): string => {
    if (!scene.rooms || scene.rooms.length === 0) return "—";
    return scene.rooms
        .map(r => (typeof r === "string" ? r : typeof r === "number" ? String(r) : (r as any).name ?? String((r as any).id)))
        .join(", ");
};

export const filterUserScenes = (scenes: BaseScene[], isAdmin: boolean, userId?: string | number) => {
    if (isAdmin) return scenes;
    const userIdNum = typeof userId === 'string' ? Number(userId) : userId;
    return scenes.filter((scene) => Number((scene as any).userId) === userIdNum);
};