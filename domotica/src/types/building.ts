export interface Floor {
  id: number;
  naam: string;
  width: number;
  height: number;
  x: number;
  y: number;
  omschrijving?: string;
}

export interface Room {
  id: number;
  naam: string;
  verdieping: number;
  width: number;
  height: number;
  x: number;
  y: number;
  omschrijving?: string;
}
