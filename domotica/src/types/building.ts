export interface Floor {
    id: number;
    name: string;
    width: number;
    height: number;
    x: number;
    y: number;
    description?: string;
}

export interface Room {
    id: number;
    name: string;
    floor: number;
    width: number;
    height: number;
    x: number;
    y: number;
    description?: string;
    type: 'living' | 'bedroom' | 'kitchen' | 'bathroom' | 'office' | 'other';
    isActive : boolean;
}
