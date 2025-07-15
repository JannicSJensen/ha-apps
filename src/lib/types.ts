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

// Dashboard layout types
export interface DashboardLayoutSettings {
  gridCols: {
    sm: number;  // Small screens
    md: number;  // Medium screens
    lg: number;  // Large screens
    xl: number;  // Extra large screens
  };
  gapSize: 'small' | 'medium' | 'large';
  cardSize: 'compact' | 'normal' | 'large';
  showTitle: boolean;
}

export interface DashboardSettings {
  [sectionId: string]: DashboardLayoutSettings;
}

export interface LayoutPreset {
  id: string;
  name: string;
  settings: DashboardLayoutSettings;
  description?: string;
}

// Default layout settings
export const defaultLayoutSettings: DashboardLayoutSettings = {
  gridCols: {
    sm: 1,
    md: 2,
    lg: 3,
    xl: 4,
  },
  gapSize: 'medium',
  cardSize: 'normal',
  showTitle: true,
};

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