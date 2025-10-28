"use client";

import {useState} from 'react';
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs.tsx";
import {AnimatePresence, motion} from 'framer-motion';
import {List, Map, Star} from 'lucide-react';
import {useFavorites} from "@/hooks/controls/useFavorites.ts";
import {FloorPlan} from "@/views/FloorPlan.tsx";
import {FavoritesView} from "@/views/Favorites.tsx";
import {ControlsList} from "@/components/controls/ControlsList.tsx";


export const Controls = () => {
    const [activeTab, setActiveTab] = useState('list');
    const favorites = useFavorites();

    const smoothTransition = {
        duration: 0.3,
        ease: [0.25, 0.1, 0.25, 1] as any,
    };

    const containerVariants = {
        hidden: {opacity: 0},
        visible: {
            opacity: 1,
            transition: {
                duration: 0.2
            }
        },
        exit: {
            opacity: 0,
            transition: {
                duration: 0.1
            }
        }
    };

    return (
        <div className="p-4 lg:p-6 space-y-4">
            <div>
                <h2 className="text-lg font-semibold text-foreground">Apparaten Beheren</h2>
                <p className="text-muted-foreground">
                    Bekijk en beheer alle apparaten in verschillende weergaven
                </p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full max-w-lg grid-cols-3">
                    <TabsTrigger value="list" className="flex items-center gap-2">
                        <List className="w-4 h-4"/>
                        Lijstweergave
                    </TabsTrigger>
                    <TabsTrigger value="floorplan" className="flex items-center gap-2">
                        <Map className="w-4 h-4"/>
                        Plattegrond
                    </TabsTrigger>
                    <TabsTrigger value="favorites" className="flex items-center gap-2">
                        <Star className="w-4 h-4"/>
                        Favorieten
                    </TabsTrigger>
                </TabsList>

                <AnimatePresence mode="wait">
                    {activeTab === 'list' && (
                        <TabsContent value="list" asChild forceMount>
                            <motion.div
                                key="list"
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                variants={containerVariants}
                                transition={smoothTransition}
                            >
                                <ControlsList favorites={favorites}/>
                            </motion.div>
                        </TabsContent>
                    )}

                    {activeTab === 'floorplan' && (
                        <TabsContent value="floorplan" asChild forceMount>
                            <motion.div
                                key="floorplan"
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                variants={containerVariants}
                                transition={smoothTransition}
                            >
                                <FloorPlan favorites={favorites}/>
                            </motion.div>
                        </TabsContent>
                    )}

                    {activeTab === 'favorites' && (
                        <TabsContent value="favorites" asChild forceMount>
                            <motion.div
                                key="favorites"
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                variants={containerVariants}
                                transition={smoothTransition}
                            >
                                <FavoritesView favorites={favorites}/>
                            </motion.div>
                        </TabsContent>
                    )}
                </AnimatePresence>
            </Tabs>
        </div>
    );
};