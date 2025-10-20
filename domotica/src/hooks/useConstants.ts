export const QUERY_KEYS = {
    FLOORS: ['floors'],
    FLOOR: (id: number) => ['floors', id],
    ROOMS: ['rooms'],
    ROOM: (id: number) => ['rooms', id],
    CONTROLS: ['controls'],
    CONTROL: (id: number) => ['controls', id],
    USER_SCENES_ALL: ['user-scenes'],
    USER_SCENES: (userId: number) => ['user-scenes', userId],
    GLOBAL_SCENES: ['global-scenes'],
    SCENE: (isGlobal: boolean, id: number) => ['scene', isGlobal ? 'global' : 'user', id],
} as const;