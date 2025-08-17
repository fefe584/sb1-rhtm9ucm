export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Route {
  id: string;
  userId: string;
  name: string;
  description?: string;
  location: string;
  activity: 'walking' | 'cycling' | 'mixed';
  difficulty: 'easy' | 'moderate' | 'hard';
  distance: number;
  duration: string;
  averageSpeed: number;
  maxSpeed: number;
  elevationGain: number;
  elevationLoss: number;
  coordinates: [number, number][];
  photos?: string[];
  createdAt: Date;
  isPublic: boolean;
}

export interface POI {
  id: string;
  type: 'crossroads' | 'shelter' | 'viewpoint' | 'visit' | 'wc' | 'picnic' | 'parking' | 'start' | 'end';
  position: [number, number];
  name?: string;
  description?: string;
}

export type MapLayer = 'streets' | 'satellite' | 'terrain' | 'topo';

export interface TrackingData {
  isTracking: boolean;
  startTime?: Date;
  coordinates: [number, number][];
  distance: number;
  duration: number;
}