import React, {useRef} from "react"
import {useForm} from "react-hook-form"
import {CANVAS_HEIGHT, CANVAS_WIDTH} from "./constants"
import {RoomPreview} from "./RoomPreview"
import {RoomFormFields} from "./RoomFormFields"
import type {RoomFormDialogProps, RoomFormValues} from "@/components/rooms/roomTypes.ts";
import {useDragAndResize} from "@/hooks/rooms/useDragAndResize.ts";

export function RoomFormDialog({
                                   initialData,
                                   onSubmit,
                                   isLoading,
                                   existingRooms = [],
                                   floors = [],
                               }: RoomFormDialogProps) {
    const defaultFloor = floors.find(f => f.id === 1) || floors[0]
    const previewRef = useRef<HTMLDivElement>(null)

    const form = useForm<RoomFormValues>({
        defaultValues: initialData || {
            name: "",
            width: 800,
            heigth: 600,
            floor: defaultFloor?.id || 1,
            x: 100,
            y: 100,
            description: "",
            type: "other",
        },
    })

    const {reset, watch, setValue} = form
    const watchedValues = watch()

    React.useEffect(() => {
        if (initialData) {
            reset({
                name: initialData.name,
                width: Math.round((initialData.width / 100) * CANVAS_WIDTH),
                heigth: Math.round((initialData.heigth / 100) * CANVAS_HEIGHT),
                floor: initialData.floor,
                x: Math.round((initialData.x / 100) * CANVAS_WIDTH),
                y: Math.round((initialData.y / 100) * CANVAS_HEIGHT),
                description: initialData.description,
                type: initialData.type,
            })
        } else {
            reset({
                name: "",
                width: 800,
                heigth: 600,
                floor: defaultFloor?.id || 1,
                x: 100,
                y: 100,
                description: "",
                type: "other",
            })
        }
    }, [initialData, reset, defaultFloor])

    const {interactionMode, handleMouseDown} = useDragAndResize(setValue, watchedValues, previewRef)

    const toPercent = (value: number, max: number) => (value / max) * 100
    const xPercent = toPercent(watchedValues.x, CANVAS_WIDTH)
    const yPercent = toPercent(watchedValues.y, CANVAS_HEIGHT)
    const widthPercent = toPercent(watchedValues.width, CANVAS_WIDTH)
    const heightPercent = toPercent(watchedValues.heigth, CANVAS_HEIGHT)

    const roomsOnCurrentFloor = existingRooms
        .filter(room => room.floor === watchedValues.floor && room.id !== (initialData as any)?.id)
        .map(room => ({
            ...room,
            xPercent: room.x,
            yPercent: room.y,
            widthPercent: room.width,
            heightPercent: room.height
        }))

    const currentFloor = floors.find(f => f.id === watchedValues.floor)

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-h-[70vh]">
            <RoomPreview
                previewRef={previewRef}
                watchedValues={watchedValues}
                xPercent={xPercent}
                yPercent={yPercent}
                widthPercent={widthPercent}
                heightPercent={heightPercent}
                roomsOnCurrentFloor={roomsOnCurrentFloor}
                currentFloorName={currentFloor?.name}
                interactionMode={interactionMode}
                onMouseDown={handleMouseDown}
            />

            <RoomFormFields
                form={form}
                floors={floors}
                isLoading={isLoading}
                onSubmit={onSubmit}
            />
        </div>
    )
}