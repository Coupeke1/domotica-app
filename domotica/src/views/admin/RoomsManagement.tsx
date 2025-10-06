import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, MapPin, Settings } from 'lucide-react';

interface Room {
    id: string;
    name: string;
    floorId: string;
    floorName: string;
    deviceCount: number;
    type: 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'office' | 'other';
    isActive: boolean;
}

// Mock API function
const fetchRooms = async (): Promise<Room[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    return [
        {
            id: '1',
            name: 'Woonkamer',
            floorId: '1',
            floorName: 'Begane grond',
            deviceCount: 8,
            type: 'living',
            isActive: true,
        },
        {
            id: '2',
            name: 'Hoofdslaapkamer',
            floorId: '2',
            floorName: 'Eerste verdieping',
            deviceCount: 5,
            type: 'bedroom',
            isActive: true,
        },
        {
            id: '3',
            name: 'Keuken',
            floorId: '1',
            floorName: 'Begane grond',
            deviceCount: 12,
            type: 'kitchen',
            isActive: true,
        },
        {
            id: '4',
            name: 'Badkamer',
            floorId: '2',
            floorName: 'Eerste verdieping',
            deviceCount: 4,
            type: 'bathroom',
            isActive: false,
        },
    ];
};

const getRoomTypeLabel = (type: Room['type']): string => {
    const labels = {
        living: 'Woonkamer',
        bedroom: 'Slaapkamer',
        kitchen: 'Keuken',
        bathroom: 'Badkamer',
        office: 'Kantoor',
        other: 'Overig',
    };
    return labels[type];
};

const getRoomTypeColor = (type: Room['type']): string => {
    const colors = {
        living: 'bg-blue-100 text-blue-800',
        bedroom: 'bg-purple-100 text-purple-800',
        kitchen: 'bg-orange-100 text-orange-800',
        bathroom: 'bg-cyan-100 text-cyan-800',
        office: 'bg-green-100 text-green-800',
        other: 'bg-gray-100 text-gray-800',
    };
    return colors[type];
};

export const RoomsManagement: React.FC = () => {
    const { data: rooms, isLoading, error } = useQuery({
        queryKey: ['rooms'],
        queryFn: fetchRooms,
    });

    if (error) {
        return (
            <div className="p-6">
                <div className="text-center py-12">
                    <p className="text-red-600">Er is een fout opgetreden bij het laden van de ruimten.</p>
                    <Button className="mt-4" onClick={() => window.location.reload()}>
                        Opnieuw proberen
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2>Ruimten beheren</h2>
                    <p className="text-muted-foreground">Beheer van ruimten per verdieping</p>
                </div>
                <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Nieuwe ruimte
                </Button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-16 w-full" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rooms?.map((room) => (
                        <Card key={room.id} className={`transition-all hover:shadow-md ${!room.isActive ? 'opacity-60' : ''}`}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4" />
                                            {room.name}
                                        </CardTitle>
                                        <CardDescription>{room.floorName}</CardDescription>
                                    </div>
                                    <Badge className={getRoomTypeColor(room.type)}>
                                        {getRoomTypeLabel(room.type)}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Apparaten</span>
                                        <span className="font-medium">{room.deviceCount}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Status</span>
                                        <Badge variant={room.isActive ? 'default' : 'secondary'}>
                                            {room.isActive ? 'Actief' : 'Inactief'}
                                        </Badge>
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <Button variant="outline" size="sm" className="flex-1">
                                            <Settings className="w-3 h-3 mr-1" />
                                            Bewerken
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {rooms && rooms.length === 0 && (
                <div className="text-center py-12">
                    <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3>Geen ruimten gevonden</h3>
                    <p className="text-muted-foreground mb-4">
                        Voeg uw eerste ruimte toe om te beginnen.
                    </p>
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Eerste ruimte toevoegen
                    </Button>
                </div>
            )}
        </div>
    );
};