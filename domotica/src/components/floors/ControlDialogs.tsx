import {Dialog, DialogContent, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {ControlFormDialog} from '@/components/controls/ControlFormDialog';
import {getDefaultValuesForType} from '@/components/controls/controlUtils';
import type {ControlFormValues} from "@/types";

interface ControlDialogsProps {
    isCreateOpen: boolean;
    isEditOpen: boolean;
    editingControl: any;
    tempCreatePos: { x: number; y: number; room: number } | null;
    onCreateClose: () => void;
    onEditClose: () => void;
    onCreateSubmit: (data: ControlFormValues) => void;
    onEditSubmit: (data: ControlFormValues) => void;
    isCreateLoading: boolean;
    isUpdateLoading: boolean;
}

export function ControlDialogs({
                                   isCreateOpen,
                                   isEditOpen,
                                   editingControl,
                                   tempCreatePos,
                                   onCreateClose,
                                   onEditClose,
                                   onCreateSubmit,
                                   onEditSubmit,
                                   isCreateLoading,
                                   isUpdateLoading,
                               }: ControlDialogsProps) {
    return (
        <>
            <Dialog open={isCreateOpen} onOpenChange={open => !open && onCreateClose()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nieuw apparaat toevoegen</DialogTitle>
                    </DialogHeader>
                    <ControlFormDialog
                        initialData={
                            tempCreatePos ? {
                                name: '',
                                type: 'light',
                                upcCode: '',
                                room: tempCreatePos.room,
                                x: tempCreatePos.x,
                                y: tempCreatePos.y,
                                description: '',
                                ...getDefaultValuesForType('light'),
                            } : undefined
                        }
                        onSubmit={onCreateSubmit}
                        isLoading={isCreateLoading}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOpen} onOpenChange={open => !open && onEditClose()}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apparaat bewerken</DialogTitle>
                    </DialogHeader>
                    <ControlFormDialog
                        initialData={
                            editingControl ? {
                                name: editingControl.name,
                                type: editingControl.type,
                                upcCode: editingControl.upcCode,
                                room: editingControl.room,
                                x: editingControl.x,
                                y: editingControl.y,
                                description: editingControl.description || '',
                                ...getDefaultValuesForType(editingControl.type),
                                defaultValue: editingControl.defaultValue,
                                value: editingControl.value,
                            } : undefined
                        }
                        onSubmit={onEditSubmit}
                        isLoading={isUpdateLoading}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
}