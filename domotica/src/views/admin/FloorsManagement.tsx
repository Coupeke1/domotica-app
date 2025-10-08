import React from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from '@/components/ui/dialog';
import {Skeleton} from '@/components/ui/skeleton';
import {Building, Edit2, Layers, Plus, Trash2} from 'lucide-react';
import {confirmDelete} from "@/components/ConfirmDelete";
import {useCreateFloor, useDeleteFloor, useFloors, useUpdateFloor} from '@/hooks/useFloor';
import {useFloorFormStore} from "@/hooks/useFloorForm";
import type {Floor} from '@/types';
import {FloorFormDialog, type FloorFormValues} from "@/components/floors/FloorFormDialog.tsx";


export const FloorsManagement: React.FC = () => {
    const {data: floors, isLoading} = useFloors();
    const createFloor = useCreateFloor();
    const updateFloor = useUpdateFloor();
    const deleteFloor = useDeleteFloor();

    const {isCreateOpen, isEditOpen, editingFloor, openCreate, closeCreate, openEdit, closeEdit} = useFloorFormStore();

    const handleCreate = (data: FloorFormValues) => {
        createFloor.mutate(
            {
                naam: data.naam,
                width: data.breedte,
                height: data.hoogte,
                x: data.positieX,
                y: data.positieY,
                omschrijving: data.omschrijving,
            },
            {onSuccess: closeCreate}
        );
    };

    const handleUpdate = (data: FloorFormValues) => {
        if (!editingFloor) return;
        updateFloor.mutate(
            {
                id: editingFloor.id,
                naam: data.naam,
                width: data.breedte,
                height: data.hoogte,
                x: data.positieX,
                y: data.positieY,
                omschrijving: data.omschrijving,
            },
            {onSuccess: closeEdit}
        );
    };

    const handleDelete = (id: number) => {
        confirmDelete("Weet u zeker dat u deze verdieping wilt verwijderen?", () =>
            deleteFloor.mutate(id)
        );
    };



    const FloorCard = ({floor}: { floor: Floor }) => (
        <Card>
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
                        <Button variant="outline" size="sm" onClick={() => openEdit(floor)}>
                            <Edit2 className="w-4 h-4"/>
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDelete(floor.id)}>
                            <Trash2 className="w-4 h-4"/>
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-muted-foreground">Afmetingen</p>
                        <p>{floor.width} × {floor.height} meter</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Positie</p>
                        <p>({floor.x}, {floor.y})</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    if (isLoading) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-8 w-64"/>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i}>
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
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Verdiepingen beheren</h2>
                    <p className="text-muted-foreground">Beheer de verdiepingen van uw gebouw</p>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={(v) => (v ? openCreate() : closeCreate())}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2"/>
                            Nieuwe verdieping
                        </Button>
                    </DialogTrigger>
                </Dialog>
            </div>

            {floors && floors.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {floors.map((floor) => <FloorCard key={floor.id} floor={floor}/>)}
                </div>
            ) : (
                <Card>
                    <CardContent className="p-8 text-center">
                        <Building className="w-12 h-12 mx-auto text-muted-foreground mb-4"/>
                        <p className="text-lg font-medium mb-2">Geen verdiepingen gevonden</p>
                        <p className="text-muted-foreground mb-4">
                            Maak uw eerste verdieping om te beginnen met de configuratie
                        </p>
                        <Button onClick={() => openCreate()}>
                            <Plus className="w-4 h-4 mr-2"/>
                            Eerste verdieping maken
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Create Dialog */}
            <Dialog open={isCreateOpen} onOpenChange={(v) => v || closeCreate()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nieuwe verdieping maken</DialogTitle>
                    </DialogHeader>
                    <FloorFormDialog onSubmit={handleCreate} isLoading={createFloor.isPending}/>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={(v) => v || closeEdit()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Verdieping bewerken</DialogTitle>
                    </DialogHeader>
                    <FloorFormDialog
                        initialData={editingFloor ? {
                            naam: editingFloor.naam,
                            breedte: editingFloor.width,
                            hoogte: editingFloor.height,
                            positieX: editingFloor.x,
                            positieY: editingFloor.y,
                            omschrijving: editingFloor.omschrijving || "",
                        } : undefined}
                        onSubmit={handleUpdate}
                        isLoading={updateFloor.isPending}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
};
