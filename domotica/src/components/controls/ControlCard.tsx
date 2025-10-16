import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit2, Layers, Trash2 } from 'lucide-react';
import type { Floor } from '@/types';

interface ControlCardProps {
    floor: Floor;
    onEdit: (floor: Floor) => void;
    onDelete: (id: number) => void;
}

export const ControlCard: React.FC<ControlCardProps> = ({ floor, onEdit, onDelete }) => (
    <Card>
        <CardHeader>
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                        <Layers className="w-5 h-5"/>
                    </div>
                    <div>
                        <CardTitle className="text-lg">{floor.name}</CardTitle>
                        <CardDescription>{floor.description}</CardDescription>
                    </div>
                </div>
                <div className="flex gap-1">
                    <Button variant="outline" size="sm" onClick={() => onEdit(floor)}>
                        <Edit2 className="w-4 h-4"/>
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onDelete(floor.id)}>
                        <Trash2 className="w-4 h-4"/>
                    </Button>
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <p className="text-muted-foreground">Afmetingen</p>
                    <p>{floor.width} × {floor.height} meter</p>
                </div>
                <div>
                    <p className="text-muted-foreground">Positie</p>
                    <p>({floor.x}, {floor.y})</p>
                </div>
            </div>
        </CardContent>
    </Card>
);