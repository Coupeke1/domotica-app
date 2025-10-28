import {Button} from '@/components/ui/button';
import {Skeleton} from '@/components/ui/skeleton';
import {useFloorPlan} from "@/hooks/floors/useFloorPlan.ts";
import {FloorPlanHeader} from "@/components/floors/FloorPlanHeader.tsx";
import {FloorPlanVisual} from "@/components/floors/FloorPlanVisual.tsx";
import {RoomDetailsPanel} from "@/components/floors/RoomDetailsPanel.tsx";
import {ControlDialogs} from "@/components/floors/ControlDialogs.tsx";
import type {useFavorites} from "@/hooks/controls/useFavorites.ts";

interface FloorPlanProps {
    favorites: ReturnType<typeof useFavorites>;
}

export const FloorPlan = ({favorites}: FloorPlanProps) => {
    const {
        floors,
        rooms,
        controlsByRoom,
        isLoading,
        error,

        selectedFloor,
        selectedRoom,
        isEditingMode,
        tempCreatePos,

        setSelectedFloor,
        setIsEditingMode,

        getControlStatus,
        handleCreateControl,
        handleUpdateControl,
        handleRoomClick,
        handleDoubleClick,
        handleSliderChange,
        handleToggleControl,
        handleToggleAllLights,
        handleSetAllHeatings,

        controlFormStore,

        createControl,
        updateControl,
    } = useFloorPlan();

    if (error) {
        return (
            <div className="p-6 text-center">
                <p className="text-red-600">Er is een fout opgetreden bij het laden.</p>
                <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
                    Opnieuw proberen
                </Button>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-8 w-32"/>
                <Skeleton className="h-64 w-full rounded-lg"/>
            </div>
        );
    }

    const currentFloor = floors.find(f => f.id === selectedFloor);

    return (
        <div className="p-6 space-y-6">
            <FloorPlanHeader
                selectedFloor={selectedFloor}
                isEditingMode={isEditingMode}
                floors={floors}
                onFloorChange={setSelectedFloor}
                onEditModeToggle={() => setIsEditingMode(prev => !prev)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <FloorPlanVisual
                        floorName={currentFloor?.name}
                        rooms={rooms}
                        controlsByRoom={controlsByRoom}
                        selectedRoom={selectedRoom}
                        getControlStatus={getControlStatus}
                        onRoomClick={handleRoomClick}
                        onRoomDoubleClick={handleDoubleClick}
                        onControlClick={controlFormStore.openEdit}
                        favorites={favorites}
                    />
                </div>

                <div className="space-y-6">
                    <RoomDetailsPanel
                        selectedRoom={selectedRoom}
                        rooms={rooms}
                        controlsByRoom={controlsByRoom}
                        getControlStatus={getControlStatus}
                        onToggleControl={handleToggleControl}
                        onSliderChange={handleSliderChange}
                        onToggleAllLights={handleToggleAllLights}
                        onSetAllHeatings={handleSetAllHeatings}
                        favorites={favorites}
                    />
                </div>
            </div>

            <ControlDialogs
                isCreateOpen={controlFormStore.isCreateOpen}
                isEditOpen={controlFormStore.isEditOpen}
                editingControl={controlFormStore.editingControl}
                tempCreatePos={tempCreatePos}
                onCreateClose={controlFormStore.closeCreate}
                onEditClose={controlFormStore.closeEdit}
                onCreateSubmit={handleCreateControl}
                onEditSubmit={handleUpdateControl}
                isCreateLoading={createControl.isPending}
                isUpdateLoading={updateControl.isPending}
            />
        </div>
    );
};