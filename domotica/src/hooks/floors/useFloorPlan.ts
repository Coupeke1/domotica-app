import {useState} from 'react';
import {useFloors} from '@/hooks/floors/useFloor.ts';
import {useRooms} from '@/hooks/rooms/useRoom';
import {useControls, useCreateControl, useUpdateControl} from '@/hooks/controls/useControls';
import {useControlFormStore} from '@/hooks/controls/useControlForm';
import type {Control} from '@/types';
import {toast} from 'sonner';
import {clampIntPercent, setAllHeatings, toggleAllLightsInRoom} from '@/components/controls/controlUtils';

export function useFloorPlan() {
    const {data: floors = [], isLoading: isLoadingFloor, error: errorFloor} = useFloors();
    const {data: rooms = [], isLoading: isLoadingRooms} = useRooms();
    const {data: controls = [], isLoading: isLoadingControls, error: errorControls} = useControls();
    const createControl = useCreateControl();
    const updateControl = useUpdateControl();

    const controlFormStore = useControlFormStore();

    const [selectedFloor, setSelectedFloor] = useState(1);
    const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
    const [isEditingMode, setIsEditingMode] = useState(false);
    const [tempCreatePos, setTempCreatePos] = useState<{ x: number; y: number; room: number } | null>(null);

    const currentRooms = rooms.filter(room => room.floor === selectedFloor);

    const controlsByRoom = controls.reduce((grouped, control) => {
        if (!grouped[control.room]) grouped[control.room] = [];
        grouped[control.room].push(control);
        return grouped;
    }, {} as Record<number, Control[]>);

    const getControlStatus = (control: Control): boolean => {
        const value = control.value as any;
        switch (control.type) {
            case 'light':
                return value?.on_off;
            case 'doorlock':
                return !value?.locked;
            case 'heating':
                return value?.temperature > 16;
            case 'audio':
                return value?.volume > 0;
            default:
                return false;
        }
    };

    const handleCreateControl = (data: any) => {
        if (!tempCreatePos && !data.room) {
            toast.error('Geen positie geselecteerd.');
            return;
        }
        const room = data.room ?? tempCreatePos!.room;

        if ((data.type === 'heating' || data.type === 'audio' || data.type === 'doorlock') &&
            controls.some(c => c.room === room && c.type === data.type)) {
            toast.error(
                data.type === 'heating' ? 'Er is al een verwarming in deze kamer.' :
                    data.type === 'audio' ? 'Er is al audio in deze kamer.' :
                        'Er is al een deurslot in deze kamer.'
            );
            return;
        }

        const x = clampIntPercent(Number(data.x ?? tempCreatePos?.x ?? 50));
        const y = clampIntPercent(Number(data.y ?? tempCreatePos?.y ?? 50));

        createControl.mutate({
            name: data.name,
            type: data.type,
            upcCode: data.upcCode,
            defaultValue: data.defaultValue,
            value: data.value,
            room,
            x,
            y,
            description: data.description,
        }, {
            onSuccess: () => {
                controlFormStore.closeCreate();
                setTempCreatePos(null);
            }
        });
    };

    const handleUpdateControl = (data: any) => {
        if (!controlFormStore.editingControl) return;
        const x = clampIntPercent(Number(data.x ?? controlFormStore.editingControl.x ?? 50));
        const y = clampIntPercent(Number(data.y ?? controlFormStore.editingControl.y ?? 50));

        updateControl.mutate({
            id: controlFormStore.editingControl.id,
            name: data.name,
            type: data.type,
            upcCode: data.upcCode,
            defaultValue: data.defaultValue,
            value: data.value,
            room: data.room,
            x,
            y,
            description: data.description,
        }, {onSuccess: controlFormStore.closeEdit});
    };

    const handleRoomClick = (e: React.MouseEvent, room: any) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = ((e.clientX - rect.left) / rect.width) * 100;
        const clickY = ((e.clientY - rect.top) / rect.height) * 100;

        if (isEditingMode) {
            setTempCreatePos({x: clampIntPercent(clickX), y: clampIntPercent(clickY), room: room.id});
            controlFormStore.openCreate();
        } else {
            setSelectedRoom(prev => prev === room.id ? null : room.id);
        }
    };

    const handleDoubleClick = (e: React.MouseEvent, room: any) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const clickX = ((e.clientX - rect.left) / rect.width) * 100;
        const clickY = ((e.clientY - rect.top) / rect.height) * 100;

        setTempCreatePos({x: clampIntPercent(clickX), y: clampIntPercent(clickY), room: room.id});
        controlFormStore.openCreate();
    };

    const handleSliderChange = (control: Control, newValue: number) => {
        let updatedValue: any;

        if (control.type === 'light') {
            const current = control.value as any;
            updatedValue = {...current, brightness: newValue};
        } else if (control.type === 'heating') {
            updatedValue = {temperature: newValue};
        } else if (control.type === 'audio') {
            const current = control.value as any;
            updatedValue = {...current, volume: newValue};
        } else return;

        updateControl.mutate({...control, value: updatedValue});
    };

    const handleToggleControl = (control: Control) => {
        let newValue: any;
        const value = control.value as any;

        switch (control.type) {
            case 'light':
                newValue = {...value, on_off: !value.on_off};
                break;
            case 'doorlock':
                newValue = {locked: !value.locked};
                break;
            case 'heating':
                newValue = {temperature: value.temperature > 16 ? 16 : 20};
                break;
            case 'audio':
                newValue = {...value, volume: value.volume > 0 ? 0 : 10};
                break;
            default:
                return;
        }

        updateControl.mutate({...control, value: newValue});
    };

    const handleToggleAllLights = () => {
        if (selectedRoom) {
            toggleAllLightsInRoom(controls, selectedRoom, updateControl);
        }
    };

    const handleSetAllHeatings = () => {
        setAllHeatings(controls, 20, updateControl);
    };

    return {
        // Data
        floors,
        rooms: currentRooms,
        controls,
        controlsByRoom,
        isLoading: isLoadingFloor || isLoadingControls || isLoadingRooms,
        error: errorFloor || errorControls,

        // State
        selectedFloor,
        selectedRoom,
        isEditingMode,
        tempCreatePos,

        // Actions
        setSelectedFloor,
        setSelectedRoom,
        setIsEditingMode,
        setTempCreatePos,

        // Methods
        getControlStatus,
        handleCreateControl,
        handleUpdateControl,
        handleRoomClick,
        handleDoubleClick,
        handleSliderChange,
        handleToggleControl,
        handleToggleAllLights,
        handleSetAllHeatings,

        // Form store
        controlFormStore,

        // Mutations
        createControl,
        updateControl,
    };
}