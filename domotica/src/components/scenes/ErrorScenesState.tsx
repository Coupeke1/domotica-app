import { Button } from "@/components/ui/button.tsx";

export const ErrorScenesState = () => {
    return (
        <div className="p-6 text-center">
            <p className="text-red-600">
                Er is een fout opgetreden bij het laden van scènes.
            </p>
            <Button
                variant="outline"
                className="mt-4"
                onClick={() => window.location.reload()}
            >
                Opnieuw proberen
            </Button>
        </div>
    );
};