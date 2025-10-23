import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Collapsible, CollapsibleContent, CollapsibleTrigger} from '@/components/ui/collapsible';
import {ChevronDown, ChevronRight} from 'lucide-react';
import {DeviceItem} from './DeviceItem';
import type {Control} from '@/types';

interface RoomSectionProps {
    room: {
        id: string;
        name: string;
        devices: any[];
    };
    isExpanded: boolean;
    onToggle: (roomId: string) => void;
    onDeviceToggle: (control: Control) => void;
    onDeviceSliderChange: (control: Control, value: number) => void;
}

export const RoomSection = ({
                                room,
                                isExpanded,
                                onToggle,
                                onDeviceToggle,
                                onDeviceSliderChange
                            }: RoomSectionProps) => {
    return (
        <Collapsible
            open={isExpanded}
            onOpenChange={() => onToggle(room.id)}
        >
            <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-start p-2 h-auto">
                    {isExpanded ? (
                        <ChevronDown className="w-4 h-4 mr-2"/>
                    ) : (
                        <ChevronRight className="w-4 h-4 mr-2"/>
                    )}
                    <span className="font-medium text-foreground">{room.name}</span>
                    <Badge variant="outline" className="ml-auto">
                        {room.devices.length}
                    </Badge>
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="ml-6 mt-2 space-y-2">
                {room.devices.map((device) => (
                    <DeviceItem
                        key={device.id}
                        device={device}
                        onToggle={onDeviceToggle}
                        onSliderChange={onDeviceSliderChange}
                    />
                ))}
            </CollapsibleContent>
        </Collapsible>
    );
};