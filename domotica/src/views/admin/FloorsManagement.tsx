import React, {useState} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '@/components/ui/dialog';
import {Skeleton} from '@/components/ui/skeleton';
import {useCreateFloor, useDeleteFloor, useFloors, useUpdateFloor} from '@/hooks/useFloor';
import type {Floor} from '@/types';

import {Building, Edit2, Layers, Plus, Trash2} from 'lucide-react';

export const FloorsManagement: React.FC = () => {
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingFloor, setEditingFloor] = useState<Floor | null>(null);
    const [formData, setFormData] = useState({
        naam: '', width: 800, height: 600, x: 0, y: 0, omschrijving: ''
    });

    const {data: floors, isLoading} = useFloors();
    const createFloor = useCreateFloor();
    const updateFloor = useUpdateFloor();
    const deleteFloor = useDeleteFloor();

    const resetForm = () => {
        setFormData({
            naam: '', width: 800, height: 600, x: 0, y: 0, omschrijving: ''
        });
    };

    const handleCreate = () => {
        if (!formData.naam.trim()) return;

        createFloor.mutate(formData, {
            onSuccess: () => {
                setIsCreateDialogOpen(false);
                resetForm();
            }
        });
    };

    const handleEdit = (floor: Floor) => {
        setEditingFloor(floor);
        setFormData({
            naam: floor.naam,
            width: floor.width,
            height: floor.height,
            x: floor.x,
            y: floor.y,
            omschrijving: floor.omschrijving || ''
        });
        setIsEditDialogOpen(true);
    };

    const handleUpdate = () => {
        if (!editingFloor || !formData.naam.trim()) return;

        updateFloor.mutate({id: editingFloor.id, ...formData}, {
            onSuccess: () => {
                setIsEditDialogOpen(false);
                setEditingFloor(null);
                resetForm();
            }
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Weet u zeker dat u deze verdieping wilt verwijderen?')) {
            deleteFloor.mutate(id);
        }
    };

    const FloorCard = ({floor}: { floor: Floor }) => {
        return (<Card>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                            <Layers className="w-5 h-5"/>
                        </div>
                        <div>
                            <CardTitle className="text-lg">{floor.naam}</CardTitle>
                            <CardDescription>{floor.omschrijving}</CardDescription>
                        </div>
                    </div>
                    <div className="flex gap-1">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(floor)}>
                            <Edit2 className="w-4 h-4"/>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(floor.id)}
                            disabled={deleteFloor.isPending}
                        >
                            <Trash2 className="w-4 h-4"/>
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-muted-foreground">Afmetingen</p>
                        <p>{floor.width} × {floor.height} px</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Positie</p>
                        <p>({floor.x}, {floor.y})</p>
                    </div>
                </div>
            </CardContent>
        </Card>);
    };

    const FormDialog = ({
                            open, onOpenChange, title, description, onSubmit, submitText, isLoading
                        }: {
        open: boolean;
        onOpenChange: (open: boolean) => void;
        title: string;
        description: string;
        onSubmit: () => void;
        submitText: string;
        isLoading: boolean;
    }) => (<Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
                <div>
                    <Label htmlFor="naam">Naam *</Label>
                    <Input
                        id="naam"
                        value={formData.naam}
                        onChange={(e) => setFormData(prev => ({...prev, naam: e.target.value}))}
                        placeholder="Bijv. Begane grond"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="width">Breedte (px)</Label>
                        <Input
                            id="width"
                            type="number"
                            value={formData.width}
                            onChange={(e) => setFormData(prev => ({...prev, width: parseInt(e.target.value) || 0}))}
                        />
                    </div>
                    <div>
                        <Label htmlFor="height">Hoogte (px)</Label>
                        <Input
                            id="height"
                            type="number"
                            value={formData.height}
                            onChange={(e) => setFormData(prev => ({
                                ...prev, height: parseInt(e.target.value) || 0
                            }))}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="x">X Positie</Label>
                        <Input
                            id="x"
                            type="number"
                            value={formData.x}
                            onChange={(e) => setFormData(prev => ({...prev, x: parseInt(e.target.value) || 0}))}
                        />
                    </div>
                    <div>
                        <Label htmlFor="y">Y Positie</Label>
                        <Input
                            id="y"
                            type="number"
                            value={formData.y}
                            onChange={(e) => setFormData(prev => ({...prev, y: parseInt(e.target.value) || 0}))}
                        />
                    </div>
                </div>

                <div>
                    <Label htmlFor="omschrijving">Omschrijving</Label>
                    <Input
                        id="omschrijving"
                        value={formData.omschrijving}
                        onChange={(e) => setFormData(prev => ({...prev, omschrijving: e.target.value}))}
                        placeholder="Optionele beschrijving"
                    />
                </div>

                <div className="flex gap-2 pt-4">
                    <Button
                        className="flex-1"
                        onClick={onSubmit}
                        disabled={!formData.naam.trim() || isLoading}
                    >
                        {isLoading ? 'Bezig...' : submitText}
                    </Button>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Annuleren
                    </Button>
                </div>
            </div>
        </DialogContent>
    </Dialog>);

    if (isLoading) {
        return (<div className="p-6 space-y-6">
            <Skeleton className="h-8 w-64"/>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (<Card key={i}>
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <Skeleton className="w-10 h-10 rounded-lg"/>
                            <div className="space-y-2">
                                <Skeleton className="h-5 w-24"/>
                                <Skeleton className="h-4 w-32"/>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                            <Skeleton className="h-8 w-full"/>
                            <Skeleton className="h-8 w-full"/>
                        </div>
                    </CardContent>
                </Card>))}
            </div>
        </div>);
    }

    return (<div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
            <div>
                <h2>Verdiepingen beheren</h2>
                <p className="text-muted-foreground">
                    Beheer de verdiepingen van uw gebouw
                </p>
            </div>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                    <Button>
                        <Plus className="w-4 h-4 mr-2"/>
                        Nieuwe verdieping
                    </Button>
                </DialogTrigger>
            </Dialog>
        </div>

        {floors && floors.length > 0 ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {floors.map((floor) => (<FloorCard key={floor.id} floor={floor}/>))}
        </div>) : (<Card>
            <CardContent className="p-8 text-center">
                <Building className="w-12 h-12 mx-auto text-muted-foreground mb-4"/>
                <p className="text-lg font-medium mb-2">Geen verdiepingen gevonden</p>
                <p className="text-muted-foreground mb-4">
                    Maak uw eerste verdieping om te beginnen met de configuratie
                </p>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2"/>
                    Eerste verdieping maken
                </Button>
            </CardContent>
        </Card>)}

        {/* Create Dialog */}
        <FormDialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
            title="Nieuwe verdieping maken"
            description="Voeg een nieuwe verdieping toe aan uw gebouw"
            onSubmit={handleCreate}
            submitText="Verdieping maken"
            isLoading={createFloor.isPending}
        />

        {/* Edit Dialog */}
        <FormDialog
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            title="Verdieping bewerken"
            description="Wijzig de eigenschappen van deze verdieping"
            onSubmit={handleUpdate}
            submitText="Wijzigingen opslaan"
            isLoading={updateFloor.isPending}
        />
    </div>);
};
