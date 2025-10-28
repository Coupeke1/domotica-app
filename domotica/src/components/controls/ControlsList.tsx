import {useState} from 'react';
import {Card, CardContent} from '@/components/ui/card.tsx';
import {Button} from '@/components/ui/button.tsx';
import {Input} from '@/components/ui/input.tsx';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select.tsx';
import {Search} from 'lucide-react';
import {useFloors} from '@/hooks/floors/useFloor.ts';
import {useRooms} from '@/hooks/rooms/useRoom.ts';
import {useControls, useUpdateControl} from '@/hooks/controls/useControls.ts';
import {FloorSection} from '@/components/controls/FloorSection.tsx';
import {controlUtils, createControlHandlers} from '@/helpers/controlUtils.ts';

interface ControlsListProps {
    favorites?: any;
}

export const ControlsList = ({favorites}: ControlsListProps) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedRooms, setExpandedRooms] = useState<string[]>(['living', 'kitchen']);
    const [typeFilter, setTypeFilter] = useState<'all' | 'light' | 'heating' | 'audio' | 'doorlock'>('all');

    const {data: floors = []} = useFloors();
    const {data: rooms = []} = useRooms();
    const {data: controls = [], isLoading: isLoadingControls} = useControls();
    const updateControl = useUpdateControl();

    const toggleRoom = (roomId: string) => {
        setExpandedRooms(prev =>
            prev.includes(roomId) ? prev.filter(id => id !== roomId) : [...prev, roomId]
        );
    };

    const deviceData = controlUtils(floors, rooms, controls, favorites);

    const filteredData = deviceData
        .map(floor => ({
            ...floor,
            rooms: floor.rooms
                .map(room => ({
                    ...room,
                    devices: room.devices.filter(device => {
                        if (typeFilter !== 'all' && device.type !== typeFilter) return false;
                        if (!searchTerm.trim()) return true;

                        const query = searchTerm.toLowerCase();
                        return device.name.toLowerCase().includes(query) || room.name.toLowerCase().includes(query);
                    }),
                }))
                .filter(room => room.devices.length > 0),
        }))
        .filter(floor => floor.rooms.length > 0);

    const {handleToggle, handleSliderChange} = createControlHandlers(updateControl);


    if (isLoadingControls) {
        return (
            <div className="p-6">
                <p className="text-muted-foreground">Loading controls...</p>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div>
                <h2 className="text-lg font-semibold text-foreground">Bedieningselementen</h2>
                <p className="text-muted-foreground">Lijst- en boomweergave van alle apparaten</p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
                <div className="relative flex-1 sm:max-w-md">
                    <Search
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"/>
                    <Input
                        placeholder="Zoek apparaten..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-white dark:bg-slate-800"
                    />
                </div>

                <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val as any)}>
                    <SelectTrigger className="w-44 bg-white dark:bg-slate-800">
                        <SelectValue placeholder="Filter op type"/>
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-slate-800">
                        <SelectItem value="all">Alle types</SelectItem>
                        <SelectItem value="light">Lampen</SelectItem>
                        <SelectItem value="heating">Verwarming</SelectItem>
                        <SelectItem value="audio">Audio</SelectItem>
                        <SelectItem value="doorlock">Deursloten</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Controls Tree */}
            <div className="space-y-4">
                {filteredData.map((floor, floorIndex) => (
                    <FloorSection
                        key={floorIndex}
                        floor={floor}
                        expandedRooms={expandedRooms}
                        onRoomToggle={toggleRoom}
                        onDeviceToggle={handleToggle}
                        onDeviceSliderChange={handleSliderChange}
                        favorites={favorites}
                    />
                ))}
            </div>

            {filteredData.length === 0 && (
                <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-zinc-700">
                    <CardContent className="text-center">
                        <p className="text-muted-foreground">Geen apparaten gevonden voor "{searchTerm}"</p>
                        <Button variant="outline" onClick={() => setSearchTerm('')} className="mt-4">
                            Zoekfilter wissen
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};
