import React from 'react';
import {Card, CardContent, CardHeader} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from '@/components/ui/dialog';
import {Building, Plus} from 'lucide-react';
import {confirmDelete} from "@/components/ConfirmDelete";
import {useCreateFloor, useDeleteFloor, useFloors, useUpdateFloor} from '@/hooks/floors/useFloor.tsx';
import {useFloorFormStore} from "@/hooks/floors/useFloorForm.tsx";
import {FloorFormDialog, type FloorFormValues} from "@/components/floors/FloorFormDialog.tsx";
import {FloorCard} from "@/components/floors/FloorCard.tsx";
import {Skeleton} from "@/components/ui/skeleton.tsx";


export const FloorsManagement: React.FC = () => {
    const {data: floors, isLoading, error} = useFloors();
    const createFloor = useCreateFloor();
    const updateFloor = useUpdateFloor();
    const deleteFloor = useDeleteFloor();

    const {isCreateOpen, isEditOpen, editingFloor, openCreate, closeCreate, openEdit, closeEdit} = useFloorFormStore();

    const handleCreate = (data: FloorFormValues) => {
        createFloor.mutate(
            {
                name: data.name,
                width: data.width,
                height: data.heigth,
                x: data.x,
                y: data.y,
                description: data.description,
            },
            {onSuccess: closeCreate}
        );
    };

    const handleUpdate = (data: FloorFormValues) => {
        if (!editingFloor) return;
        updateFloor.mutate(
            {
                id: editingFloor.id,
                name: data.name,
                width: data.width,
                height: data.heigth,
                x: data.x,
                y: data.y,
                description: data.description,
            },
            {onSuccess: closeEdit}
        );
    };

    const handleDelete = (id: number) => {
        confirmDelete("Weet u zeker dat u deze verdieping wilt verwijderen?", () =>
            deleteFloor.mutate(id)
        );
    };

    if (error) {
        return (
            <div className="p-6">
                <div className="text-center py-12">
                    <p className="text-red-600">Er is een fout opgetreden bij het laden van de verdiepingen.</p>
                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={() => window.location.reload()}
                    >
                        Opnieuw proberen
                    </Button>
                </div>
            </div>
        );
    }


    return (
        <div className="p-6 space-y-6">
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i} className="animate-pulse">
                            <CardHeader>
                                <Skeleton className="h-5 w-3/4 mb-2"/>
                                <Skeleton className="h-4 w-1/2"/>
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-24 w-full"/>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <>
                    {/* Header */}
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

                    {/* Floors list or empty state */}
                    {floors && floors.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {floors.map((floor) => (
                                <FloorCard
                                    key={floor.id}
                                    floor={floor}
                                    onDelete={handleDelete}
                                    onEdit={openEdit}
                                />
                            ))}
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
                                initialData={
                                    editingFloor
                                        ? {
                                            name: editingFloor.name,
                                            width: editingFloor.width,
                                            heigth: editingFloor.height,
                                            x: editingFloor.x,
                                            y: editingFloor.y,
                                            description: editingFloor.description || '',
                                        }
                                        : undefined
                                }
                                onSubmit={handleUpdate}
                                isLoading={updateFloor.isPending}
                            />
                        </DialogContent>
                    </Dialog>
                </>
            )}
        </div>
    );
}
