export const parseTimeToMinutes = (timeString: string): number => {
    if (!timeString) return 0;
    const [hoursPart, minutesPart] = timeString.split(":").map(Number);
    const hours = isNaN(hoursPart) ? 0 : hoursPart;
    const minutes = isNaN(minutesPart) ? 0 : minutesPart;
    return (hours * 60 + minutes) % 1440;
};

export const normalizeToHHMM = (timeString?: string | null): string | null => {
    if (!timeString) return null;
    const [hoursPart, minutesPart] = timeString.split(":").map(Number);
    const hours = isNaN(hoursPart) ? 0 : hoursPart;
    const minutes = isNaN(minutesPart) ? 0 : minutesPart;
    const format = (n: number) => String(n).padStart(2, "0");
    return `${format(hours)}:${format(minutes)}`;
};

export const isTimeInSlot = (
    slotStartTime?: string | null,
    slotEndTime?: string | null,
    timeToCheckInMinutes?: number
): boolean => {
    if (!slotStartTime || !slotEndTime || timeToCheckInMinutes == null) return false;

    const slotStartMinutes = parseTimeToMinutes(slotStartTime);
    const slotEndMinutes = parseTimeToMinutes(slotEndTime);
    const normalizedCheckMinutes = ((timeToCheckInMinutes % 1440) + 1440) % 1440;

    if (slotStartMinutes === slotEndMinutes) return true;
    if (slotStartMinutes < slotEndMinutes) {
        return normalizedCheckMinutes >= slotStartMinutes && normalizedCheckMinutes < slotEndMinutes;
    }
    return normalizedCheckMinutes >= slotStartMinutes || normalizedCheckMinutes < slotEndMinutes;
};

const decomposeSlotToIntervals = (slotStartMinutes: number, slotEndMinutes: number): Array<[number, number]> => {
    if (slotStartMinutes === slotEndMinutes) return [[0, 1440]];
    if (slotStartMinutes < slotEndMinutes) return [[slotStartMinutes, slotEndMinutes]];
    return [[slotStartMinutes, 1440], [0, slotEndMinutes]];
};

export const slotsOverlap = (
    slotAStart: string,
    slotAEnd: string,
    slotBStart: string,
    slotBEnd: string
): boolean => {
    const slotAStartMinutes = parseTimeToMinutes(slotAStart);
    const slotAEndMinutes = parseTimeToMinutes(slotAEnd);
    const slotBStartMinutes = parseTimeToMinutes(slotBStart);
    const slotBEndMinutes = parseTimeToMinutes(slotBEnd);

    const slotAIntervals = decomposeSlotToIntervals(slotAStartMinutes, slotAEndMinutes);
    const slotBIntervals = decomposeSlotToIntervals(slotBStartMinutes, slotBEndMinutes);

    for (const [aStart, aEnd] of slotAIntervals) {
        for (const [bStart, bEnd] of slotBIntervals) {
            if (Math.max(aStart, bStart) < Math.min(aEnd, bEnd)) return true;
        }
    }

    return false;
};
