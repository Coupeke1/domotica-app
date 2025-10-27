import {clampIntPercent, computeDoorlockOffset, getDeviceIcon} from '@/components/controls/controlUtils';
import type {Control} from '@/types';
import React from "react";

interface RoomVisualProps {
    room: any;
    controls: Control[];
    isSelected: boolean;
    getControlStatus: (control: Control) => boolean;
    onRoomClick: (e: React.MouseEvent, room: any) => void;
    onRoomDoubleClick: (e: React.MouseEvent, room: any) => void;
    onControlClick: (control: Control) => void;
}

export function RoomVisual({
                               room,
                               controls,
                               isSelected,
                               getControlStatus,
                               onRoomClick,
                               onRoomDoubleClick,
                               onControlClick
                           }: RoomVisualProps) {
    const doorLocksInRoom = controls.filter(c => c.type === 'doorlock');

    return (
        <div
            className={`absolute border-2 rounded cursor-pointer transition-all overflow-visible ${
                isSelected
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-card hover:bg-accent/5'
            }`}
            style={{
                left: `${room.x}%`,
                top: `${room.y}%`,
                width: `${room.width}%`,
                height: `${room.height}%`
            }}
            onClick={e => onRoomClick(e, room)}
            onDoubleClick={e => onRoomDoubleClick(e, room)}
        >
            <div className="relative w-full h-full">
                <div className="absolute top-1 left-1 z-10">
                    <p className="text-xs font-medium bg-background/80 px-1 rounded">{room.name}</p>
                </div>

                <div className="absolute inset-0">
                    {controls.map(control => {
                        const Icon = getDeviceIcon(control.type);
                        let renderX: number, renderY: number, transform: string;

                        if (control.type === 'doorlock') {
                            const pos = computeDoorlockOffset(control, doorLocksInRoom);
                            renderX = pos.x;
                            renderY = pos.y;
                            transform = pos.transform;
                        } else {
                            renderX = clampIntPercent(control.x);
                            renderY = clampIntPercent(control.y);
                            transform = 'translate(-50%, -50%)';
                        }

                        return (
                            <div
                                key={control.id}
                                style={{
                                    position: 'absolute',
                                    left: `${renderX}%`,
                                    top: `${renderY}%`,
                                    transform,
                                    zIndex: control.type === 'doorlock' ? 50 : 30
                                }}
                                className="flex items-center justify-center"
                                onClick={e => {
                                    e.stopPropagation();
                                    onControlClick(control);
                                }}
                            >
                                <div
                                    className="w-6 h-6 flex items-center justify-center rounded-full bg-background shadow-sm border border-border">
                                    <Icon
                                        className={`w-4 h-4 ${
                                            getControlStatus(control)
                                                ? 'text-green-600'
                                                : 'text-muted-foreground'
                                        }`}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}