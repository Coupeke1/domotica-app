import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export const confirmDelete = (message: string, onConfirm: () => void) => {
    toast.custom((t) => (
        <div className="flex flex-col gap-3 bg-background border border-border p-4 rounded-lg shadow-md transition-colors">
            <div>
                <p className="font-medium text-foreground">Bevestigen</p>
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
                <Button size="sm" variant="outline" onClick={() => toast.dismiss(t)}>
                    Annuleren
                </Button>
            </div>
        </div>
    ));
};
