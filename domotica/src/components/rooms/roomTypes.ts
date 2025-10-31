import type { RoomType } from "@/components/rooms/RoomPopOver"
import type { Floor, Room } from "@/types/building.ts"

export interface RoomFormValues {
    name: string
    width: number
    height: number
    floor: number
    x: number
    y: number
    description: string
    type: RoomType
}

export interface RoomFormDialogProps {
    initialData?: RoomFormValues
    onSubmit: (data: RoomFormValues) => void
    isLoading?: boolean
    existingRooms?: Room[]
    floors?: Floor[]
}

export interface DragState {
    x: number
    y: number
    roomX: number
    roomY: number
    roomWidth: number
    roomHeight: number
}