import React from "react"
import { RESIZE_HANDLE_SIZE } from "./constants"
import {getCursor} from "@/helpers/roomUtils.ts";

interface ResizeHandlesProps {
    onMouseDown: (e: React.MouseEvent, mode: string) => void
}

export function ResizeHandles({ onMouseDown }: ResizeHandlesProps) {
    const edges = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']

    return (
        <>
            {edges.map(edge => {
                const isCorner = edge.length === 2
                const style: React.CSSProperties = {}

                if (edge.includes('n')) style.top = -RESIZE_HANDLE_SIZE / 2
                if (edge.includes('s')) style.bottom = -RESIZE_HANDLE_SIZE / 2
                if (edge.includes('e')) style.right = -RESIZE_HANDLE_SIZE / 2
                if (edge.includes('w')) style.left = -RESIZE_HANDLE_SIZE / 2

                if (!edge.includes('n') && !edge.includes('s')) {
                    style.top = '50%'
                    style.transform = 'translateY(-50%)'
                }
                if (!edge.includes('e') && !edge.includes('w')) {
                    style.left = '50%'
                    style.transform = 'translateX(-50%)'
                }

                return (
                    <div
                        key={edge}
                        className={`absolute pointer-events-auto ${getCursor(edge)} ${
                            isCorner ? 'w-3 h-3' : edge === 'n' || edge === 's' ? 'w-full h-2' : 'w-2 h-full'
                        } hover:bg-blue-500/50 transition-colors`}
                        style={style}
                        onMouseDown={(e) => onMouseDown(e, `resize-${edge}`)}
                    >
                        {isCorner && (
                            <div className="absolute inset-0 bg-blue-600 rounded-full opacity-70"/>
                        )}
                    </div>
                )
            })}
        </>
    )
}