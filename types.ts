
export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Equipment {
  id: string;
  name: string;
  quantity: number;
}

export interface Pole {
  id: string;
  name: string;
  position: Coordinates;
  equipment: Equipment[];
}

export interface Cable {
  id: string;
  startPoleId: string;
  endPoleId: string;
  equipment: Equipment[];
  type: string;
}

export type Tool = 'SELECT' | 'POLE' | 'CABLE';

export type SelectedElement = {
    type: 'POLE' | 'CABLE';
    id: string;
}
