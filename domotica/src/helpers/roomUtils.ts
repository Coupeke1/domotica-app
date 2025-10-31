import type { RoomType } from "@/components/rooms/RoomPopOver"

export const getRoomColor = (type: RoomType, isPreview: boolean = false, isCurrent: boolean = false) => {
    if (isCurrent) {
        switch (type) {
            case 'living':
                return 'bg-blue-500/40 border-blue-600 border-2 shadow-lg shadow-blue-500/20'
            case 'bedroom':
                return 'bg-purple-500/40 border-purple-600 border-2 shadow-lg shadow-purple-500/20'
            case 'kitchen':
                return 'bg-orange-500/40 border-orange-600 border-2 shadow-lg shadow-orange-500/20'
            case 'bathroom':
                return 'bg-cyan-500/40 border-cyan-600 border-2 shadow-lg shadow-cyan-500/20'
            case 'office':
                return 'bg-green-500/40 border-green-600 border-2 shadow-lg shadow-green-500/20'
            default:
                return 'bg-gray-500/40 border-gray-600 border-2 shadow-lg shadow-gray-500/20'
        }
    }

    if (isPreview) {
        switch (type) {
            case 'living':
                return 'bg-blue-500/20 border-blue-500'
            case 'bedroom':
                return 'bg-purple-500/20 border-purple-500'
            case 'kitchen':
                return 'bg-orange-500/20 border-orange-500'
            case 'bathroom':
                return 'bg-cyan-500/20 border-cyan-500'
            case 'office':
                return 'bg-green-500/20 border-green-500'
            default:
                return 'bg-gray-500/20 border-gray-500'
        }
    }
    return 'border-border bg-card'
}

export const getCursor = (edge: string) => {
    const cursors: Record<string, string> = {
        'n': 'cursor-ns-resize',
        's': 'cursor-ns-resize',
        'e': 'cursor-ew-resize',
        'w': 'cursor-ew-resize',
        'ne': 'cursor-nesw-resize',
        'nw': 'cursor-nwse-resize',
        'se': 'cursor-nwse-resize',
        'sw': 'cursor-nesw-resize'
    }
    return cursors[edge] || 'cursor-grab'
}