import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog.tsx";
import { SceneFormDialog } from "@/components/scenes/SceneFormDialog.tsx";

interface SceneDialogsProps {
    isCreateOpen: boolean;
    isEditOpen: boolean;
    editingScene: any;
    onCreateClose: () => void;
    onEditClose: () => void;
    onCreateSubmit: (data: any) => void;
    onEditSubmit: (data: any) => void;
    createLoading: boolean;
    updateLoading: boolean;
}

export const SceneDialogs = ({
                                 isCreateOpen,
                                 isEditOpen,
                                 editingScene,
                                 onCreateClose,
                                 onEditClose,
                                 onCreateSubmit,
                                 onEditSubmit,
                                 createLoading,
                                 updateLoading,
                             }: SceneDialogsProps) => {
    return (
        <>
            <Dialog open={isCreateOpen} onOpenChange={open => !open && onCreateClose()}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Nieuwe scène maken</DialogTitle>
                        <DialogDescription>
                            Maak een nieuwe scène aan om meerdere apparaten tegelijk te bedienen.
                        </DialogDescription>
                    </DialogHeader>
                    <SceneFormDialog
                        initialData={null}
                        onSubmit={onCreateSubmit}
                        isLoading={createLoading}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isEditOpen} onOpenChange={open => !open && onEditClose()}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Scène bewerken</DialogTitle>
                        <DialogDescription>
                            Pas de instellingen van deze scène aan.
                        </DialogDescription>
                    </DialogHeader>
                    <SceneFormDialog
                        initialData={editingScene}
                        onSubmit={onEditSubmit}
                        isLoading={updateLoading}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
};