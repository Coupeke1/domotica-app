import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {ScrollArea} from "@/components/ui/scroll-area";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Skeleton} from "@/components/ui/skeleton";
import {useNavigate} from "react-router-dom";

interface Scene {
    name: string;
    rooms: string[];
    active: boolean;
}

interface ActiveScenesCardProps {
    scenes?: Scene[];
    isLoading?: boolean;
}

export const ActiveScenesCard = ({scenes, isLoading}: ActiveScenesCardProps) => {
    const navigate = useNavigate();
    const goToScenes = () => navigate("/scenes");

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle>Actieve Scènes</CardTitle>
                <CardDescription>Huidige scène-instellingen</CardDescription>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col">
                <ScrollArea className="h-[300px] pr-2">
                    {isLoading ? (
                        <div className="space-y-3">
                            {[...Array(3)].map((_, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between p-3 border rounded-lg"
                                >
                                    <div className="space-y-1">
                                        <Skeleton className="h-4 w-16"/>
                                        <Skeleton className="h-3 w-24"/>
                                    </div>
                                    <Skeleton className="h-5 w-12"/>
                                </div>
                            ))}
                        </div>
                    ) : scenes && scenes.length > 0 ? (
                        <div className="space-y-3">
                            {scenes.map((scene, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-3 border rounded-lg
                             transition transform hover:-translate-y-0.5 hover:shadow-sm hover:bg-muted/50"
                                >
                                    <div>
                                        <p className="font-medium">{scene.name}</p>
                                        <p className="text-sm text-muted-foreground">{scene.rooms.join(", ")}</p>
                                    </div>
                                    <Badge variant={scene.active ? "default" : "secondary"}>
                                        {scene.active ? "Actief" : "Inactief"}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-center py-4">Geen scènes beschikbaar</p>
                    )}
                </ScrollArea>

                <Button
                    variant="outline"
                    className="w-full mt-4 transform transition-all duration-150
                     hover:-translate-y-1 hover:shadow-md
                     active:translate-y-0
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
                    onClick={goToScenes}
                >
                    Alle scènes beheren
                </Button>
            </CardContent>
        </Card>
    );
};
