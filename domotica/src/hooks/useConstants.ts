export const QUERY_KEYS = {
    FLOORS: ['floors'],
    FLOOR: (id: number) => ['floors', id],
} as const;