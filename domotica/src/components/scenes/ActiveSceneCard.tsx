import {motion} from "framer-motion";
import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import type {BaseScene} from "@/types";

interface ActiveSceneCardProps {
    activeScene: BaseScene;
    deactivatingSceneId: number | null;
    onDeactivate: (id: number, isGlobal?: boolean) => void;
    getDeviceCount: (scene: BaseScene) => number;
}

export const ActiveSceneCard = ({
                                    activeScene,
                                    deactivatingSceneId,
                                    onDeactivate,
                                    getDeviceCount
                                }: ActiveSceneCardProps) => {
    return (
        <motion.div
            key={activeScene.id}
            initial={{opacity: 0, scale: 0.95, y: -10}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.9, y: -10}}
            transition={{duration: 0.35, ease: "easeInOut"}}
        >
            <Card className="bg-blue-50 border-blue-200 shadow-md dark:bg-zinc-900 dark:border-zinc-800">
                <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                        <motion.div
                            className="w-3 h-3 rounded-full bg-blue-500 dark:bg-blue-400"
                            animate={{scale: [1, 1.4, 1]}}
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                            }}
                        />
                        <div>
                            <p className="font-medium text-foreground">
                                Scène "{activeScene.name}" is momenteel actief
                            </p>
                            <p className="text-sm text-blue-600 dark:text-blue-300">
                                {getDeviceCount(activeScene)} apparaten worden
                                beheerd
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            className="ml-auto"
                            onClick={() =>
                                onDeactivate(
                                    Number(activeScene.id),
                                    (activeScene as any).isGlobal ||
                                    (activeScene as any).owner === "System"
                                )
                            }
                            disabled={
                                deactivatingSceneId === Number(activeScene.id)
                            }
                        >
                            {deactivatingSceneId === Number(activeScene.id)
                                ? "Bezig..."
                                : "Deactiveren"}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
};