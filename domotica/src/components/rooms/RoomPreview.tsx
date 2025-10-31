import React from "react"
import {Maximize2, MousePointer2, Move} from "lucide-react"
import type {Room} from "@/types/building.ts"
import {ResizeHandles} from "./ResizeHandles"
import {getRoomColor} from "@/helpers/roomUtils.ts";
import type {RoomFormValues} from "@/components/rooms/roomTypes.ts";

interface RoomPreviewProps {
    previewRef: React.RefObject<HTMLDivElement | null>
    watchedValues: RoomFormValues
    xPercent: number
    yPercent: number
    widthPercent: number
    heightPercent: number
    roomsOnCurrentFloor: Array<Room & {
        xPercent: number;
        yPercent: number;
        widthPercent: number;
        heightPercent: number
    }>
    currentFloorName?: string
    interactionMode: string | null
    onMouseDown: (e: React.MouseEvent, mode: string) => void
}

export function RoomPreview({
                                previewRef,
                                watchedValues,
                                xPercent,
                                yPercent,
                                widthPercent,
                                heightPercent,
                                roomsOnCurrentFloor,
                                currentFloorName,
                                interactionMode,
                                onMouseDown
                            }: RoomPreviewProps) {
    return (
        <div className="flex flex-col space-y-4">
            <div
                className="border rounded-xl p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 shadow-inner">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold flex items-center gap-2">
                        <MousePointer2 className="w-4 h-4"/>
                        Visuele Preview
                    </h3>
                    <div className="text-sm text-muted-foreground bg-background/60 px-3 py-1 rounded-full">
                        {currentFloorName || `Verdieping ${watchedValues.floor}`}
                    </div>
                </div>

                <div
                    ref={previewRef}
                    className="relative w-full h-[400px] bg-white dark:bg-gray-950 rounded-lg border-2 border-dashed border-border overflow-hidden shadow-inner select-none"
                >
                    {/* Existing rooms */}
                    {roomsOnCurrentFloor.map(room => (
                        <div
                            key={room.id}
                            className={`absolute border-2 rounded transition-all ${getRoomColor(room.type, true)}`}
                            style={{
                                left: `${room.xPercent}%`,
                                top: `${room.yPercent}%`,
                                width: `${room.widthPercent}%`,
                                height: `${room.heightPercent}%`,
                            }}
                        >
                            <div className="relative w-full h-full pointer-events-none">
                                <div className="absolute top-1 left-1">
                                    <p className="text-xs font-medium bg-background/80 px-1.5 py-0.5 rounded opacity-60">
                                        {room.name}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Current room preview */}
                    <div
                        className={`absolute rounded transition-all ${interactionMode ? 'duration-0' : 'duration-300'} ${getRoomColor(watchedValues.type, false, true)} ${interactionMode === 'drag' ? 'cursor-grabbing' : 'cursor-grab'}`}
                        style={{
                            left: `${xPercent}%`,
                            top: `${yPercent}%`,
                            width: `${widthPercent}%`,
                            height: `${heightPercent}%`,
                        }}
                        onMouseDown={(e) => onMouseDown(e, 'drag')}
                    >
                        <div className="relative w-full h-full pointer-events-none">
                            <div className="absolute top-1 left-1">
                                <p className="text-xs font-bold bg-background/95 px-2 py-1 rounded shadow-sm">
                                    {watchedValues.name || "Nieuwe Ruimte"}
                                </p>
                            </div>
                        </div>

                        <ResizeHandles onMouseDown={onMouseDown}/>
                    </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4 text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Move className="w-3 h-3"/>
                            ({watchedValues.x}, {watchedValues.y})
                        </span>
                        <span className="flex items-center gap-1">
                            <Maximize2 className="w-3 h-3"/>
                            {watchedValues.width} × {watchedValues.heigth}
                        </span>
                    </div>
                    <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        {roomsOnCurrentFloor.length} bestaand{roomsOnCurrentFloor.length !== 1 ? 'e' : ''}
                    </span>
                </div>

                <div className="mt-2 text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950/20 px-3 py-2 rounded-lg">
                    💡 <strong>Tip:</strong> Sleep de kamer om te verplaatsen, of sleep de randen/hoeken om de
                    grootte aan te passen
                </div>
            </div>
        </div>
    )
}