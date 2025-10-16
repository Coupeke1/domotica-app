export const QUERY_KEYS = {
    FLOORS: ['floors'],
    FLOOR: (id: number) => ['floors', id],
    ROOMS: ['rooms'],
    ROOM: (id: number) => ['rooms', id],
    CONTROLS: ['controls'],
    CONTROL: (id: number) => ['controls', id],
} as const;