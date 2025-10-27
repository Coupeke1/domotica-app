import {Layers} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '@/components/ui/select';

interface FloorPlanHeaderProps {
    selectedFloor: number;
    isEditingMode: boolean;
    floors: any[];
    onFloorChange: (floor: number) => void;
    onEditModeToggle: () => void;
}

export function FloorPlanHeader({
                                    selectedFloor,
                                    isEditingMode,
                                    floors,
                                    onFloorChange,
                                    onEditModeToggle
                                }: FloorPlanHeaderProps) {
    return (
        <div className="flex items-center justify-between">
            <div>
                <h2>Plattegrond</h2>
                <p className="text-muted-foreground">Beheer je apparaten op een interactieve plattegrond</p>
            </div>
            <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-muted-foreground"/>
                <Select value={String(selectedFloor)} onValueChange={v => onFloorChange(Number(v))}>
                    <SelectTrigger className="w-48">
                        <SelectValue/>
                    </SelectTrigger>
                    <SelectContent>
                        {floors.map(floor => (
                            <SelectItem key={floor.id} value={String(floor.id)}>{floor.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button
                    variant={isEditingMode ? 'destructive' : 'default'}
                    onClick={onEditModeToggle}
                >
                    {isEditingMode ? 'Add Controls Mode' : 'Select Rooms Mode'}
                </Button>
            </div>
        </div>
    );
}