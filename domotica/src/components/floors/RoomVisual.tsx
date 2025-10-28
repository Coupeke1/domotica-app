import {clampIntPercent, computeDoorlockOffset, getDeviceIcon} from '@/components/controls/controlUtils';
import type {Control} from '@/types';
import React from "react";
import {Button} from '@/components/ui/button';
import {Star} from 'lucide-react';

interface RoomVisualProps {
    room: any;
    controls: Control[];
    isSelected: boolean;
    getControlStatus: (control: Control) => boolean;
    onRoomClick: (e: React.MouseEvent, room: any) => void;
    onRoomDoubleClick: (e: React.MouseEvent, room: any) => void;
    onControlClick: (control: Control) => void;
    favorites?: any;
}

export function RoomVisual({
                               room,
                               controls,
                               isSelected,
                               getControlStatus,
                               onRoomClick,
                               onRoomDoubleClick,
                               onControlClick,
                               favorites
                           }: RoomVisualProps) {
    const doorLocksInRoom = controls.filter(c => c.type === 'doorlock');

    const handleControlFavorite = (control: Control, e: React.MouseEvent) => {
        e.stopPropagation();
        favorites?.toggleFavorite(control.id);
    };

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
                        const isFavorite = favorites?.isFavorite(control.id);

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
                                className="flex flex-col items-center justify-center group"
                                onClick={e => {
                                    e.stopPropagation();
                                    onControlClick(control);
                                }}
                            >
                                {/* Favorieten ster */}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={(e) => handleControlFavorite(control, e)}
                                    className={`h-6 w-6 absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity ${
                                        isFavorite ? 'opacity-100' : ''
                                    }`}
                                >
                                    <Star
                                        className={`w-3 h-3 ${
                                            isFavorite
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-muted-foreground'
                                        }`}
                                    />
                                </Button>

                                {/* Control icoon */}
                                <div
                                    className={`w-6 h-6 flex items-center justify-center rounded-full bg-background shadow-sm border ${
                                        isFavorite
                                            ? 'border-yellow-400 shadow-yellow-400/20'
                                            : 'border-border'
                                    } ${
                                        getControlStatus(control)
                                            ? 'ring-2 ring-green-400'
                                            : ''
                                    }`}
                                >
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