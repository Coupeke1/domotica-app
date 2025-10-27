import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Palette, Plus } from "lucide-react";

interface EmptyScenesStateProps {
    onCreate: () => void;
}

export const EmptyScenesState = ({ onCreate }: EmptyScenesStateProps) => {
    return (
        <Card>
            <CardContent className="p-8 text-center">
                <Palette className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">Geen scènes gevonden</p>
                <p className="text-muted-foreground mb-4">
                    Maak uw eerste scène om snel meerdere apparaten te bedienen
                </p>
                <Button onClick={onCreate}>
                    <Plus className="w-4 h-4 mr-2" />
                    Eerste scène maken
                </Button>
            </CardContent>
        </Card>
    );
};