import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

import {
    Plus,
    Edit2,
    Trash2,
    Layers,
    Building,
    MoreHorizontal
} from 'lucide-react';

export const FloorsManagement: React.FC = () => {
    const [floors, setFloors] = useState([
        {
            id: '1',
            name: 'Begane grond',
            order: 0,
            description: 'Hoofdverdieping met woonruimten',
            rooms: 4,
            devices: 15,
            created: '2024-01-15',
        },
        {
            id: '2',
            name: 'Eerste verdieping',
            order: 1,
            description: 'Slaapkamers en badkamer',
            rooms: 3,
            devices: 10,
            created: '2024-01-15',
        },
        {
            id: '3',
            name: 'Zolder',
            order: 2,
            description: 'Opslagruimte en studeerkamer',
            rooms: 2,
            devices: 3,
            created: '2024-02-01',
        },
    ]);

    const [editingFloor, setEditingFloor] = useState<any>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleEdit = (floor: any) => {
        setEditingFloor(floor);
        setIsDialogOpen(true);
    };

    const handleAdd = () => {
        setEditingFloor(null);
        setIsDialogOpen(true);
    };

    const handleDelete = (floorId: string) => {
        setFloors(floors.filter(f => f.id !== floorId));
    };

    const handleSave = () => {
        // Simulate save
        setIsDialogOpen(false);
        setEditingFloor(null);
    };

    return (
        <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="flex items-center gap-2">
                        <Layers className="w-5 h-5" />
                        Verdiepingen beheren
                    </h2>
                    <p className="text-muted-foreground">
                        Beheer de verdiepingen en hun indeling
                    </p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={handleAdd}>
                            <Plus className="w-4 h-4 mr-2" />
                            Verdieping toevoegen
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editingFloor ? 'Verdieping bewerken' : 'Nieuwe verdieping'}
                            </DialogTitle>
                            <DialogDescription>
                                Configureer de verdieping instellingen
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="floor-name">Verdieping naam</Label>
                                <Input
                                    id="floor-name"
                                    placeholder="Bijv. Begane grond"
                                    defaultValue={editingFloor?.name || ''}
                                />
                            </div>
                            <div>
                                <Label htmlFor="floor-description">Beschrijving</Label>
                                <Input
                                    id="floor-description"
                                    placeholder="Korte beschrijving van de verdieping"
                                    defaultValue={editingFloor?.description || ''}
                                />
                            </div>
                            <div>
                                <Label htmlFor="floor-order">Volgorde</Label>
                                <Input
                                    id="floor-order"
                                    type="number"
                                    placeholder="0"
                                    defaultValue={editingFloor?.order || floors.length}
                                />
                            </div>

                            <div className="flex gap-2 pt-4">
                                <Button onClick={handleSave} className="flex-1">
                                    {editingFloor ? 'Wijzigingen opslaan' : 'Verdieping maken'}
                                </Button>
                                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Annuleren
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Layers className="w-5 h-5 text-blue-600" />
                            <div>
                                <p className="text-sm text-muted-foreground">Totaal verdiepingen</p>
                                <p className="text-2xl font-semibold">{floors.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Building className="w-5 h-5 text-green-600" />
                            <div>
                                <p className="text-sm text-muted-foreground">Totaal ruimten</p>
                                <p className="text-2xl font-semibold">
                                    {floors.reduce((total, floor) => total + floor.rooms, 0)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 bg-purple-600 rounded"></div>
                            <div>
                                <p className="text-sm text-muted-foreground">Totaal apparaten</p>
                                <p className="text-2xl font-semibold">
                                    {floors.reduce((total, floor) => total + floor.devices, 0)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Floors Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Verdiepingen overzicht</CardTitle>
                    <CardDescription>
                        Beheer alle verdiepingen in het gebouw
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Naam</TableHead>
                                <TableHead>Beschrijving</TableHead>
                                <TableHead>Volgorde</TableHead>
                                <TableHead>Ruimten</TableHead>
                                <TableHead>Apparaten</TableHead>
                                <TableHead>Aangemaakt</TableHead>
                                <TableHead className="w-[100px]">Acties</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {floors.sort((a, b) => a.order - b.order).map((floor) => (
                                <TableRow key={floor.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-2">
                                            <Layers className="w-4 h-4 text-muted-foreground" />
                                            {floor.name}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {floor.description}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{floor.order}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{floor.rooms} ruimten</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{floor.devices} apparaten</Badge>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {new Date(floor.created).toLocaleDateString('nl-NL')}
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="sm">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleEdit(floor)}>
                                                    <Edit2 className="w-4 h-4 mr-2" />
                                                    Bewerken
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() => handleDelete(floor.id)}
                                                    className="text-red-600"
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Verwijderen
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Empty State */}
            {floors.length === 0 && (
                <Card>
                    <CardContent className="p-8 text-center">
                        <Layers className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-lg font-medium mb-2">Geen verdiepingen gevonden</p>
                        <p className="text-muted-foreground mb-4">
                            Maak uw eerste verdieping om ruimten te kunnen toevoegen
                        </p>
                        <Button onClick={handleAdd}>
                            <Plus className="w-4 h-4 mr-2" />
                            Eerste verdieping maken
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};