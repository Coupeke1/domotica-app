import {Card, CardContent, CardHeader} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Skeleton} from '@/components/ui/skeleton';
import {Building, Plus} from 'lucide-react';
import {useCreateRoom, useDeleteRoom, useRooms, useUpdateRoom} from "@/hooks/rooms/useRoom.ts";
import {useFloors} from "@/hooks/floors/useFloor.ts";
import {useRoomFormStore} from "@/hooks/rooms/useRoomForm.ts";
import {confirmDelete} from "@/components/ConfirmDelete.tsx";
import {RoomCard} from "@/components/rooms/RoomCard.tsx";
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from "@/components/ui/dialog.tsx";
import type {RoomFormValues} from "@/components/rooms/roomTypes.ts";
import {CANVAS_HEIGHT, CANVAS_WIDTH} from "@/components/rooms/constants.ts";
import {RoomFormDialog} from "@/components/rooms/RoomFormDialog.tsx";

export const RoomsManagement = () => {
    const {data: rooms, isLoading, error} = useRooms();
    const {data: floors = []} = useFloors();
    const createRoom = useCreateRoom();
    const updateRoom = useUpdateRoom();
    const deleteRoom = useDeleteRoom();

    const {isCreateOpen, isEditOpen, editingRoom, openCreate, closeCreate, openEdit, closeEdit} = useRoomFormStore();

    const handleDelete = (id: number) => {
        confirmDelete("Weet u zeker dat u deze ruimte wilt verwijderen?", () =>
            deleteRoom.mutate(id)
        );
    };

    const handleCreate = (data: RoomFormValues) => {
        createRoom.mutate(
            {
                name: data.name,
                width: (data.width / CANVAS_WIDTH) * 100,
                height: (data.height / CANVAS_HEIGHT) * 100,
                floor: data.floor,
                x: (data.x / CANVAS_WIDTH) * 100,
                y: (data.y / CANVAS_HEIGHT) * 100,
                description: data.description,
                type: data.type,
            },
            {onSuccess: closeCreate}
        );
    };

    const handleUpdate = (data: RoomFormValues) => {
        if (!editingRoom) return;
        updateRoom.mutate(
            {
                id: editingRoom.id,
                name: data.name,
                width: (data.width / CANVAS_WIDTH) * 100,
                height: (data.height / CANVAS_HEIGHT) * 100,
                x: (data.x / CANVAS_WIDTH) * 100,
                y: (data.y / CANVAS_HEIGHT) * 100,
                description: data.description,
                type: data.type
            },
            {onSuccess: closeEdit}
        );
    };

    if (error) {
        return (
            <div className="p-6">
                <div className="text-center py-12">
                    <p className="text-red-600">Er is een fout opgetreden bij het laden van de ruimtes.</p>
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
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2>Ruimten beheren</h2>
                    <p className="text-muted-foreground">Beheer van ruimten per verdieping</p>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={open => open ? openCreate() : closeCreate()}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2"/>
                            Nieuwe ruimte
                        </Button>
                    </DialogTrigger>
                </Dialog>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader>
                                <Skeleton className="h-5 w-3/4"/>
                                <Skeleton className="h-4 w-1/2"/>
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-16 w-full"/>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rooms?.map((room) => (
                        <RoomCard
                            key={room.id}
                            room={room}
                            onDelete={handleDelete}
                            onEdit={openEdit}
                        />
                    ))}
                </div>
            )}

            {rooms && rooms.length === 0 && (
                <Card>
                    <CardContent className="p-8 text-center">
                        <Building className="w-12 h-12 mx-auto text-muted-foreground mb-4"/>
                        <p className="text-lg font-medium mb-2">Geen ruimtes gevonden</p>
                        <p className="text-muted-foreground mb-4">
                            Maak uw eerste ruimte om te beginnen
                        </p>
                        <Button onClick={openCreate}>
                            <Plus className="w-4 h-4 mr-2"/>
                            Eerste ruimte maken
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Create Dialog */}
            <Dialog open={isCreateOpen} onOpenChange={open => open || closeCreate()}>
                <DialogContent className="max-w-[95vw] lg:max-w-6xl max-h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>Nieuwe ruimte maken</DialogTitle>
                    </DialogHeader>
                    <RoomFormDialog
                        onSubmit={handleCreate}
                        isLoading={createRoom.isPending}
                        existingRooms={rooms}
                        floors={floors}
                    />
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={open => open || closeEdit()}>
                <DialogContent className="max-w-[95vw] lg:max-w-6xl max-h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>Ruimte bewerken</DialogTitle>
                    </DialogHeader>
                    <RoomFormDialog
                        initialData={
                            editingRoom ? {
                                name: editingRoom.name,
                                width: editingRoom.width,
                                height: editingRoom.height,
                                floor: editingRoom.floor,
                                x: editingRoom.x,
                                y: editingRoom.y,
                                description: editingRoom.description || '',
                                type: editingRoom.type || 'living',
                            } : undefined
                        }
                        onSubmit={handleUpdate}
                        isLoading={updateRoom.isPending}
                        existingRooms={rooms}
                        floors={floors}
                    />
                </DialogContent>
            </Dialog>

        </div>
    );
}