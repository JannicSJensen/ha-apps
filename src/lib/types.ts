// Common types for the application

// Theme-related types
export interface ThemeSettings {
  theme: string;
  followHA: boolean;
  haThemeName: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  settings: ThemeSettings;
}

// Area and Room types
export interface Area {
  id: string;
  name: string;
  entities?: string[];
}

export interface RoomGroup {
  name: string;
  entities: string[];
}