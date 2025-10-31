import React, {useEffect, useState} from "react"
import {type UseFormSetValue} from "react-hook-form"
import type {DragState, RoomFormValues} from "@/components/rooms/roomTypes.ts";
import {CANVAS_HEIGHT, CANVAS_WIDTH, MIN_ROOM_SIZE} from "@/components/rooms/constants.ts";

export function useDragAndResize(
    setValue: UseFormSetValue<RoomFormValues>,
    watchedValues: RoomFormValues,
    previewRef: React.RefObject<HTMLDivElement | null> // <- nullable toegevoegd
) {
    const [interactionMode, setInteractionMode] = useState<string | null>(null)
    const [dragStart, setDragStart] = useState<DragState>({
        x: 0,
        y: 0,
        roomX: 0,
        roomY: 0,
        roomWidth: 0,
        roomHeight: 0
    })

    const getMousePosition = (e: MouseEvent | React.MouseEvent) => {
        if (!previewRef.current) return {x: 0, y: 0}
        const rect = previewRef.current.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH
        const y = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT
        return {x: Math.max(0, Math.min(CANVAS_WIDTH, x)), y: Math.max(0, Math.min(CANVAS_HEIGHT, y))}
    }

    const handleMouseDown = (e: React.MouseEvent, mode: string) => {
        e.stopPropagation()
        const pos = getMousePosition(e)
        setInteractionMode(mode)
        setDragStart({
            x: pos.x,
            y: pos.y,
            roomX: watchedValues.x,
            roomY: watchedValues.y,
            roomWidth: watchedValues.width,
            roomHeight: watchedValues.heigth
        })
    }

    const handleMouseMove = (e: MouseEvent) => {
        if (!interactionMode || !previewRef.current) return

        const pos = getMousePosition(e)
        const deltaX = pos.x - dragStart.x
        const deltaY = pos.y - dragStart.y

        if (interactionMode === 'drag') {
            const newX = Math.max(0, Math.min(CANVAS_WIDTH - watchedValues.width, dragStart.roomX + deltaX))
            const newY = Math.max(0, Math.min(CANVAS_HEIGHT - watchedValues.heigth, dragStart.roomY + deltaY))
            setValue('x', Math.round(newX))
            setValue('y', Math.round(newY))
        } else if (interactionMode.startsWith('resize-')) {
            const edge = interactionMode.replace('resize-', '')
            let newX = dragStart.roomX
            let newY = dragStart.roomY
            let newWidth = dragStart.roomWidth
            let newHeight = dragStart.roomHeight

            if (edge.includes('e')) {
                newWidth = Math.max(MIN_ROOM_SIZE, Math.min(CANVAS_WIDTH - dragStart.roomX, dragStart.roomWidth + deltaX))
            }
            if (edge.includes('w')) {
                const maxDelta = dragStart.roomWidth - MIN_ROOM_SIZE
                const constrainedDelta = Math.max(-dragStart.roomX, Math.min(maxDelta, deltaX))
                newX = dragStart.roomX + constrainedDelta
                newWidth = dragStart.roomWidth - constrainedDelta
            }
            if (edge.includes('s')) {
                newHeight = Math.max(MIN_ROOM_SIZE, Math.min(CANVAS_HEIGHT - dragStart.roomY, dragStart.roomHeight + deltaY))
            }
            if (edge.includes('n')) {
                const maxDelta = dragStart.roomHeight - MIN_ROOM_SIZE
                const constrainedDelta = Math.max(-dragStart.roomY, Math.min(maxDelta, deltaY))
                newY = dragStart.roomY + constrainedDelta
                newHeight = dragStart.roomHeight - constrainedDelta
            }

            setValue('x', Math.round(newX))
            setValue('y', Math.round(newY))
            setValue('width', Math.round(newWidth))
            setValue('heigth', Math.round(newHeight))
        }
    }

    const handleMouseUp = () => {
        setInteractionMode(null)
    }

    useEffect(() => {
        if (interactionMode) {
            window.addEventListener('mousemove', handleMouseMove)
            window.addEventListener('mouseup', handleMouseUp)
            return () => {
                window.removeEventListener('mousemove', handleMouseMove)
                window.removeEventListener('mouseup', handleMouseUp)
            }
        }
    }, [interactionMode, dragStart, watchedValues])

    return {
        interactionMode,
        handleMouseDown
    }
}
