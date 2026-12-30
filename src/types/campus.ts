export type LocationCategory =
  | 'Academic'
  | 'Administration'
  | 'Laboratories'
  | 'Library'
  | 'Sports'
  | 'Food and Cafeteria'
  | 'Parking'
  | 'Hostels'
  | 'Technology Park'
  | 'Nearby Places'
  | 'Events and Hangouts';

export type SidebarFilter =
  | 'All'
  | 'Favorites'
  | 'Recent'
  | LocationCategory;

export type Language = 'en' | 'ta';

export type MapMode = '3d' | '2d';

export type CameraPreset = 'aerial' | 'entrance' | 'overview' | 'courtyard';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BuildingBounds {
  width: number;
  depth: number;
  height: number;
}

export interface CampusLocation {
  id: string;
  name: string;
  nameTa: string;
  shortName: string;
  category: LocationCategory;
  description: string;
  descriptionTa: string;
  aliases: string[];
  facilities: string[];
  floors: string;
  locationLabel: string;
  isIllustrative: boolean;
  isMajorLandmark?: boolean;
  position: [number, number, number];
  rotationY?: number;
  bounds: BuildingBounds;
  cameraOffset: [number, number, number];
  cameraTargetOffset?: [number, number, number];
  accentColor: string;
  previewImage?: string;
  previewCaption?: string;
  collidable: boolean;
  entryNodeId: string;
}

export interface TourStop {
  id: string;
  stopNumber: number;
  locationId: string;
  title: string;
  titleTa: string;
  narration: string;
  narrationTa: string;
  durationSec: number;
  cameraOffset: [number, number, number];
}

export interface RouteNode {
  id: string;
  x: number;
  z: number;
  label?: string;
  locationId?: string;
}

export interface RouteEdge {
  from: string;
  to: string;
  instruction?: string;
  instructionTa?: string;
}

export interface RouteStep {
  nodeId: string;
  label: string;
  instruction: string;
  instructionTa: string;
  distanceMeters: number;
  position: [number, number, number];
}

export interface ComputedRoute {
  fromId: string;
  toId: string;
  pathNodes: RouteNode[];
  totalDistanceMeters: number;
  estimatedMinutes: number;
  steps: RouteStep[];
}

export interface WalkerState {
  x: number;
  z: number;
  yaw: number;
}

export interface VirtualWalkStatus {
  active: boolean;
  paused: boolean;
  progress: number;
  destinationName: string;
}
