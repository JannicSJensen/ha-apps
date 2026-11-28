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

// Default layout presets
export const defaultLayoutPresets: LayoutPreset[] = [
  {
    id: 'compact-dense',
    name: 'Compact & Dense',
    description: 'Maximizes information density with compact cards and small gaps',
    settings: {
      gridCols: { sm: 1, md: 3, lg: 4, xl: 6 },
      gapSize: 'small',
      cardSize: 'compact',
      showTitle: false,
    }
  },
  {
    id: 'comfortable',
    name: 'Comfortable',
    description: 'Balanced layout with good spacing and normal card size',
    settings: {
      gridCols: { sm: 1, md: 2, lg: 3, xl: 4 },
      gapSize: 'medium',
      cardSize: 'normal',
      showTitle: true,
    }
  },
  {
    id: 'spacious',
    name: 'Spacious',
    description: 'Generous spacing with large cards for easier reading',
    settings: {
      gridCols: { sm: 1, md: 2, lg: 2, xl: 3 },
      gapSize: 'large',
      cardSize: 'large',
      showTitle: true,
    }
  },
  {
    id: 'mobile-first',
    name: 'Mobile First',
    description: 'Optimized for mobile devices with simple single-column layout',
    settings: {
      gridCols: { sm: 1, md: 1, lg: 2, xl: 3 },
      gapSize: 'medium',
      cardSize: 'normal',
      showTitle: true,
    }
  },
  {
    id: 'desktop-power',
    name: 'Desktop Power',
    description: 'High-density layout designed for wide desktop screens',
    settings: {
      gridCols: { sm: 1, md: 2, lg: 4, xl: 6 },
      gapSize: 'small',
      cardSize: 'compact',
      showTitle: false,
    }
  }
];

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

// Smart Groups types
export interface SmartGroupFilter {
  areas?: string[];
  domains?: string[];
  entityPattern?: string;
  attributes?: Record<string, any>;
}

export interface SmartGroup {
  id: string;
  name: string;
  type: 'area' | 'device-type' | 'custom';
  filters: SmartGroupFilter;
  entities: string[];
  color?: string;
  icon?: string;
  isVisible: boolean;
  sortOrder: number;
  description?: string;
}

// Card configuration types
export interface CardConfig {
  id: string;
  entityId: string;
  cardType: 'light' | 'climate' | 'security' | 'sensor' | 'media' | 'camera' | 'alarm' | 'cover' | 'vacuum' | 'weather' | 
            'thermostat' | 'area' | 'battery' | 'button' | 'climate-controls' | 'entity' | 'entry-controls' | 
            'fan-controls' | 'garbage-collection' | 'grid' | 'lock' | 'person' | 'picture-entity' | 'row' | 'sidebar' | 
            'switch' | 'trigger' | 'unavailable' | 'weather-forecast' | 'iframe';
  position: number;
  customTitle?: string;
  customProps?: Record<string, any>;
}

export interface DashboardConfig {
  [sectionId: string]: {
    cards: CardConfig[];
    layout: DashboardLayoutSettings;
  };
}