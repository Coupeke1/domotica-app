import {toast} from "sonner";
import {Button} from "@/components/ui/button.tsx";

export const confirmDelete = (message: string, onConfirm: () => void) => {
    toast.custom((t) => {
        return (<div className="flex flex-col gap-3 bg-background border p-4 rounded-lg shadow-md">
            <div>
                <p className="font-medium">Bevestigen</p>
                <p className="text-sm text-muted-foreground">{message}</p>
            </div>
            <div className="flex gap-2">
                <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                        onConfirm();
                        toast.dismiss(t);
                    }}
                >
                    Verwijderen
                </Button>
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast.dismiss(t)}
                >
                    Annuleren
                </Button>
            </div>
        </div>);
    });
};
