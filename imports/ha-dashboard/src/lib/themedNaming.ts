/**
 * Themed Naming Patterns for Home Assistant Dashboard
 * Provides consistent naming conventions across menu sections and components
 */

// Device category naming patterns - always plural for consistency
export const deviceNamingPatterns = {
  // Lighting & Energy
  lighting: {
    main: "Smart Lighting",
    secondary: ["Light Controls", "Brightness Manager", "Color Lights", "Scene Lighting"],
    descriptive: ["Ambient Lighting", "Task Lighting", "Accent Lighting", "Outdoor Lighting"]
  },
  energy: {
    main: "Energy Monitor",
    secondary: ["Power Management", "Energy Analytics", "Solar Panel", "Battery Status"],
    descriptive: ["Energy Efficiency", "Power Consumption", "Grid Monitor", "Renewable Energy"]
  },
  switches: {
    main: "Power Outlets",
    secondary: ["Smart Switches", "Wall Outlets", "Extension Cords", "Power Strips"],
    descriptive: ["Automated Switches", "Remote Control", "Timer Switches", "Smart Plugs"]
  },

  // Climate & Environment
  climate: {
    main: "Climate Control",
    secondary: ["Temperature Control", "HVAC System", "Thermostat", "Air Quality"],
    descriptive: ["Smart Thermostat", "Zone Control", "Energy Saver", "Comfort Mode"]
  },
  fans: {
    main: "Ventilation Fans",
    secondary: ["Ceiling Fans", "Exhaust Fans", "Air Circulation", "Bathroom Fans"],
    descriptive: ["Smart Fans", "Speed Control", "Timer Fans", "Motion Fans"]
  },
  weather: {
    main: "Weather Station",
    secondary: ["Outdoor Sensors", "Weather Monitor", "Climate Data", "Forecast"],
    descriptive: ["Local Weather", "Weather Alerts", "Environmental Data", "Atmospheric Monitor"]
  },

  // Security & Safety
  security: {
    main: "Security System",
    secondary: ["Alarm System", "Motion Sensors", "Door Sensors", "Security Hub"],
    descriptive: ["Home Security", "Perimeter Defense", "Intrusion Detection", "Alert System"]
  },
  locks: {
    main: "Door Locks",
    secondary: ["Smart Locks", "Entry Control", "Access Management", "Keypad Locks"],
    descriptive: ["Secure Entry", "Remote Access", "Lock Status", "Entry Log"]
  },
  cameras: {
    main: "Camera Network",
    secondary: ["Security Cameras", "Surveillance", "Video Monitor", "Recording System"],
    descriptive: ["Smart Cameras", "Motion Detection", "Live View", "Camera Feed"]
  },

  // Water & Garden
  water: {
    main: "Water Management",
    secondary: ["Water Monitor", "Leak Detection", "Water Usage", "Irrigation"],
    descriptive: ["Smart Water", "Conservation", "Quality Monitor", "Flow Control"]
  },
  garden: {
    main: "Garden Center",
    secondary: ["Plant Care", "Irrigation System", "Garden Sensors", "Grow Lights"],
    descriptive: ["Smart Garden", "Plant Monitor", "Automated Care", "Garden Analytics"]
  },
  plants: {
    main: "Plant Monitor",
    secondary: ["Plant Sensors", "Growth Tracker", "Plant Health", "Care Schedule"],
    descriptive: ["Plant Care", "Growth Analytics", "Health Monitor", "Smart Planters"]
  }
};

// Room-based naming patterns - descriptive and location-specific
export const roomNamingPatterns = {
  livingRoom: {
    main: "Living Room",
    variations: ["Main Living", "Family Room", "Lounge", "Great Room"],
    contexts: ["Entertainment Center", "Relaxation Zone", "Social Space"]
  },
  bedroom: {
    main: "Master Bedroom",
    variations: ["Main Bedroom", "Primary Bedroom", "Guest Bedroom", "Kids Bedroom"],
    contexts: ["Sleep Zone", "Rest Area", "Private Space"]
  },
  kitchen: {
    main: "Kitchen",
    variations: ["Main Kitchen", "Cooking Area", "Culinary Center", "Chef's Kitchen"],
    contexts: ["Cooking Zone", "Prep Area", "Dining Prep"]
  },
  bathroom: {
    main: "Bathroom",
    variations: ["Main Bathroom", "Master Bath", "Guest Bath", "Powder Room"],
    contexts: ["Wellness Center", "Spa Zone", "Personal Care"]
  },
  office: {
    main: "Home Office",
    variations: ["Study Room", "Work Space", "Business Center", "Productivity Zone"],
    contexts: ["Creative Space", "Focus Zone", "Command Center"]
  },
  garage: {
    main: "Garage",
    variations: ["Workshop", "Storage Area", "Utility Space", "Work Shop"],
    contexts: ["Project Zone", "Tool Center", "Storage Hub"]
  }
};

// Feature-based naming patterns - action + descriptive noun
export const featureNamingPatterns = {
  automation: {
    main: "Smart Automation",
    variations: ["Intelligent Control", "Auto Systems", "Smart Rules", "Workflow Manager"],
    contexts: ["Home Intelligence", "Automated Living", "Smart Responses"]
  },
  analytics: {
    main: "Analytics Hub",
    variations: ["Data Center", "Performance Monitor", "Usage Analytics", "Insights Dashboard"],
    contexts: ["Smart Insights", "Data Intelligence", "System Analytics"]
  },
  discovery: {
    main: "Device Discovery",
    variations: ["Auto Discovery", "Device Scanner", "Network Explorer", "Device Finder"],
    contexts: ["Smart Detection", "Auto Setup", "Device Manager"]
  },
  grouping: {
    main: "Smart Grouping",
    variations: ["Intelligent Groups", "Auto Groups", "Smart Collections", "Device Clusters"],
    contexts: ["Group Intelligence", "Smart Organization", "Dynamic Groups"]
  }
};

// Entertainment & media naming patterns
export const entertainmentNamingPatterns = {
  audio: {
    main: "Audio System",
    variations: ["Sound System", "Music Center", "Audio Hub", "Speaker Network"],
    contexts: ["Multi-Room Audio", "Sound Control", "Music Manager"]
  },
  media: {
    main: "Media Center",
    variations: ["Entertainment Hub", "Streaming Center", "AV System", "Content Hub"],
    contexts: ["Home Theater", "Media Hub", "Entertainment Zone"]
  },
  gaming: {
    main: "Gaming Zone",
    variations: ["Game Center", "Gaming Hub", "Play Area", "Entertainment Room"],
    contexts: ["Gaming Setup", "Play Zone", "Game Room"]
  }
};

// Core system naming patterns - simple and direct
export const systemNamingPatterns = {
  overview: {
    main: "Dashboard Overview",
    variations: ["Home Overview", "System Status", "Main Dashboard", "Control Center"],
    contexts: ["Command Center", "System Hub", "Home Control"]
  },
  settings: {
    main: "Dashboard Settings",
    variations: ["System Settings", "Configuration", "Preferences", "Setup Center"],
    contexts: ["System Config", "Control Panel", "Admin Center"]
  },
  templates: {
    main: "Card Templates",
    variations: ["Template Library", "Card Gallery", "Layout Templates", "Design Templates"],
    contexts: ["Template Center", "Card Builder", "Layout Manager"]
  }
};

// Utility functions for consistent naming
export class ThemeNamingUtil {
  
  /**
   * Generate a consistent name for a device category
   */
  static getDeviceName(category: keyof typeof deviceNamingPatterns, variant: 'main' | 'secondary' | 'descriptive' = 'main'): string {
    const patterns = deviceNamingPatterns[category];
    if (!patterns) return category;
    
    if (variant === 'main') return patterns.main;
    if (variant === 'secondary') return patterns.secondary[0];
    if (variant === 'descriptive') return patterns.descriptive[0];
    
    return patterns.main;
  }

  /**
   * Generate a consistent name for a room
   */
  static getRoomName(room: keyof typeof roomNamingPatterns, variant: 'main' | 'variation' | 'context' = 'main'): string {
    const patterns = roomNamingPatterns[room];
    if (!patterns) return room;
    
    if (variant === 'main') return patterns.main;
    if (variant === 'variation') return patterns.variations[0];
    if (variant === 'context') return patterns.contexts[0];
    
    return patterns.main;
  }

  /**
   * Generate a consistent name for a feature
   */
  static getFeatureName(feature: keyof typeof featureNamingPatterns, variant: 'main' | 'variation' | 'context' = 'main'): string {
    const patterns = featureNamingPatterns[feature];
    if (!patterns) return feature;
    
    if (variant === 'main') return patterns.main;
    if (variant === 'variation') return patterns.variations[0];
    if (variant === 'context') return patterns.contexts[0];
    
    return patterns.main;
  }

  /**
   * Validate if a name follows the theme patterns
   */
  static validateName(name: string, expectedCategory: 'device' | 'room' | 'feature' | 'system'): boolean {
    const allPatterns = {
      device: deviceNamingPatterns,
      room: roomNamingPatterns,
      feature: featureNamingPatterns,
      system: systemNamingPatterns
    };

    const categoryPatterns = allPatterns[expectedCategory];
    for (const key in categoryPatterns) {
      const patterns = categoryPatterns[key as keyof typeof categoryPatterns];
      if (patterns.main === name) return true;
      if ('variations' in patterns && patterns.variations.includes(name)) return true;
      if ('secondary' in patterns && patterns.secondary.includes(name)) return true;
      if ('descriptive' in patterns && patterns.descriptive.includes(name)) return true;
      if ('contexts' in patterns && patterns.contexts.includes(name)) return true;
    }

    return false;
  }

  /**
   * Suggest alternative names for consistency
   */
  static suggestNames(category: 'device' | 'room' | 'feature' | 'system', subcategory?: string): string[] {
    const allPatterns = {
      device: deviceNamingPatterns,
      room: roomNamingPatterns,
      feature: featureNamingPatterns,
      system: systemNamingPatterns
    };

    if (subcategory && allPatterns[category][subcategory as keyof typeof allPatterns[typeof category]]) {
      const patterns = allPatterns[category][subcategory as keyof typeof allPatterns[typeof category]];
      const suggestions = [patterns.main];
      
      if ('variations' in patterns) suggestions.push(...patterns.variations);
      if ('secondary' in patterns) suggestions.push(...patterns.secondary);
      if ('descriptive' in patterns) suggestions.push(...patterns.descriptive);
      if ('contexts' in patterns) suggestions.push(...patterns.contexts);
      
      return suggestions;
    }

    // Return all main names for the category
    return Object.values(allPatterns[category]).map(pattern => pattern.main);
  }

  /**
   * Generate a themed description for a menu section
   */
  static generateDescription(category: 'device' | 'room' | 'feature' | 'system', subcategory?: string): string {
    const descriptions = {
      device: {
        lighting: "Smart lighting controls and scene management",
        energy: "Power monitoring and energy efficiency tracking",
        switches: "Smart outlet and switch controls",
        climate: "Temperature and climate control systems",
        fans: "Ventilation and air circulation management",
        weather: "Weather monitoring and environmental data",
        security: "Home security and alarm systems",
        locks: "Smart lock and access control",
        cameras: "Video surveillance and monitoring",
        water: "Water usage and leak detection systems",
        garden: "Garden automation and plant care",
        plants: "Plant health monitoring and care"
      },
      room: {
        livingRoom: "Central entertainment and social space controls",
        bedroom: "Private bedroom comfort and lighting",
        kitchen: "Cooking area appliances and utilities",
        bathroom: "Bathroom utilities and comfort systems",
        office: "Productivity and work environment controls",
        garage: "Workshop and storage area management"
      },
      feature: {
        automation: "Intelligent home automation rules and workflows",
        analytics: "System performance and usage insights",
        discovery: "Automatic device detection and setup",
        grouping: "Smart device organization and grouping"
      },
      system: {
        overview: "Central dashboard and system status",
        settings: "System configuration and preferences",
        templates: "Card templates and layout management"
      }
    };

    if (subcategory && descriptions[category][subcategory as keyof typeof descriptions[typeof category]]) {
      return descriptions[category][subcategory as keyof typeof descriptions[typeof category]];
    }

    return `${category} management and controls`;
  }
}