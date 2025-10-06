import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {useAuth} from "@/contexts/AuthContext";

import {
    Play,
    Plus,
    Edit2,
    Trash2,
    Home,
    Moon,
    Sun,
    Car,
    Palette,
    Settings
} from 'lucide-react';

export const Scenes: React.FC = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';
    const [selectedScene, setSelectedScene] = useState<string | null>(null);

    const userScenes = [
        {
            id: 'home',
            name: 'Thuis',
            description: 'Normale verlichting en temperatuur',
            icon: Home,
            active: true,
            owner: 'Jan Peters',
            rooms: ['Woonkamer', 'Keuken', 'Gang'],
            devices: 8,
            isGlobal: false
        },
        {
            id: 'evening',
            name: 'Avond',
            description: 'Dimme verlichting voor ontspanning',
            icon: Moon,
            active: false,
            owner: 'Jan Peters',
            rooms: ['Woonkamer', 'Slaapkamer'],
            devices: 6,
            isGlobal: false
        },
        {
            id: 'away',
            name: 'Weg',
            description: 'Energiebesparing en beveiliging',
            icon: Car,
            active: false,
            owner: 'Jan Peters',
            rooms: ['Alle ruimten'],
            devices: 12,
            isGlobal: false
        },
    ];

    const globalScenes = [
        {
            id: 'morning',
            name: 'Ochtend',
            description: 'Zachte start van de dag',
            icon: Sun,
            active: false,
            owner: 'Systeem',
            rooms: ['Alle ruimten'],
            devices: 15,
            isGlobal: true
        },
        {
            id: 'party',
            name: 'Feest',
            description: 'Muziek en sfeerverlichting',
            icon: Palette,
            active: false,
            owner: 'Maria van der Berg',
            rooms: ['Woonkamer', 'Keuken', 'Tuin'],
            devices: 10,
            isGlobal: true
        },
    ];

    const allScenes = [...userScenes, ...(isAdmin ? globalScenes : [])];

    const activateScene = (sceneId: string) => {
        setSelectedScene(sceneId);
        // Simulate scene activation
        setTimeout(() => {
            setSelectedScene(null);
        }, 2000);
    };

    const SceneCard = ({ scene }: { scene: any }) => {
        const Icon = scene.icon;
        const isActivating = selectedScene === scene.id;

        return (
            <Card className={`transition-all ${scene.active ? 'ring-2 ring-blue-500' : ''}`}>
                <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${scene.active ? 'bg-blue-100 text-blue-600' : 'bg-gray-100'}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg">{scene.name}</CardTitle>
                                <CardDescription>{scene.description}</CardDescription>
                            </div>
                        </div>
                        <div className="flex gap-1">
                            {scene.active && (
                                <Badge variant="default" className="text-xs">Actief</Badge>
                            )}
                            {scene.isGlobal && (
                                <Badge variant="outline" className="text-xs">Globaal</Badge>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">Ruimten</p>
                                <p>{scene.rooms.join(', ')}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Apparaten</p>
                                <p>{scene.devices} apparaten</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Eigenaar</p>
                                <p>{scene.owner}</p>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                onClick={() => activateScene(scene.id)}
                                disabled={scene.active || isActivating}
                                className="flex-1"
                                variant={scene.active ? "secondary" : "default"}
                            >
                                <Play className="w-4 h-4 mr-2" />
                                {isActivating ? 'Activeren...' : scene.active ? 'Actief' : 'Activeren'}
                            </Button>

                            {(scene.owner === user?.username || isAdmin) && (
                                <div className="flex gap-1">
                                    <Button variant="outline" size="sm">
                                        <Edit2 className="w-4 h-4" />
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Scènes</h2>
                    <p className="text-muted-foreground">
                        Beheer en activeer vooraf ingestelde configuraties
                    </p>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Nieuwe scène
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Nieuwe scène maken</DialogTitle>
                            <DialogDescription>
                                Maak een nieuwe scène met uw gewenste instellingen
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 ">
                            <div>
                                <Label htmlFor="scene-name" className="pb-2">Scène naam</Label>
                                <Input id="scene-name" placeholder="Bijv. Romantische avond" />
                            </div>
                            <div>
                                <Label htmlFor="scene-description" className="pb-2">Beschrijving</Label>
                                <Input id="scene-description" placeholder="Korte beschrijving..." />
                            </div>

                            <div>
                                <Label>Ruimten selecteren</Label>
                                <div className="grid grid-cols-2 gap-2 mt-2">
                                    {['Woonkamer', 'Keuken', 'Slaapkamer 1', 'Slaapkamer 2', 'Badkamer', 'Gang'].map((room) => (
                                        <div key={room} className="flex items-center space-x-2">
                                            <Checkbox id={room} />
                                            <Label htmlFor={room} className="text-sm">{room}</Label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {isAdmin && (
                                <div className="flex items-center space-x-2">
                                    <Checkbox id="global" />
                                    <Label htmlFor="global" className="text-sm">
                                        Maak beschikbaar voor alle gebruikers
                                    </Label>
                                </div>
                            )}

                            <div className="flex gap-2 pt-4">
                                <Button className="flex-1">Scène maken</Button>
                                <Button variant="outline">Annuleren</Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Active Scene Banner */}
            {allScenes.some(scene => scene.active) && (
                <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                            <div>
                                <p className="font-medium">
                                    Scène "{allScenes.find(s => s.active)?.name}" is momenteel actief
                                </p>
                                <p className="text-sm text-blue-600">
                                    {allScenes.find(s => s.active)?.devices} apparaten worden beheerd
                                </p>
                            </div>
                            <Button variant="outline" size="sm" className="ml-auto">
                                Deactiveren
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* User's Scenes */}
            <div>
                <h3 className="mb-4">Mijn scènes</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                    {userScenes.map((scene) => (
                        <SceneCard key={scene.id} scene={scene} />
                    ))}
                </div>
            </div>

            {/* Global/Admin Scenes */}
            {isAdmin && globalScenes.length > 0 && (
                <div>
                    <h3 className="mb-4 flex items-center gap-2">
                        <Settings className="w-4 h-4" />
                        Globale scènes
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                        {globalScenes.map((scene) => (
                            <SceneCard key={scene.id} scene={scene} />
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {allScenes.length === 0 && (
                <Card>
                    <CardContent className="p-8 text-center">
                        <Palette className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-lg font-medium mb-2">Geen scènes gevonden</p>
                        <p className="text-muted-foreground mb-4">
                            Maak uw eerste scène om snel meerdere apparaten te bedienen
                        </p>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="w-4 h-4 mr-2" />
                                    Eerste scène maken
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                {/* Same dialog content as above */}
                            </DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};