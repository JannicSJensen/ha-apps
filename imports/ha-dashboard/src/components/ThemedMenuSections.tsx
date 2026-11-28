import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useKV } from '@github/spark/hooks';
import {
  House,
  LightbulbFilament,
  Thermometer,
  Lock,
  Fan,
  PresentationChart,
  Plugs,
  Drop,
  Bed,
  FlowerLotus,
  Gear,
  HouseLine,
  SquaresFour,
  PencilSimple,
  Trash,
  DotsThreeVertical,
  Sparkle,
  Brain,
  MagicWand,
  Car,
  Shield,
  Heart,
  Eye,
  Lightbulb,
  CircuitBoard,
  Lightning,
  Wifi,
  Monitor,
  Speaker,
  MicrophoneStage,
  Camera,
  PhoneX,
  FilmStrip,
  GameController,
  Calendar,
  Clock,
  Bell,
  EnvelopeSimple,
  MapPin,
  Sun,
  CloudRain,
  Wind,
  Snowflake,
  TreeEvergreen,
  FlowerTulip,
  Leaf,
  Bug,
  Fish
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useCallback } from "react";
import { useDragAndDrop } from "@/hooks/useDragAndDrop";
import { ErrorBoundary } from "./ErrorBoundary";
import { MenuItemEditor } from "./MenuItemEditor";
import { NavItem, iconMap } from "./Sidebar";
import { Separator } from "@/components/ui/separator";

// Enhanced icon map with more themed icons
export const themedIconMap: Record<string, JSX.Element> = {
  ...iconMap,
  // Home & Living
  "House": <House weight="fill" />,
  "HouseLine": <HouseLine weight="fill" />,
  "Bed": <Bed weight="fill" />,
  "Car": <Car weight="fill" />,
  
  // Lighting & Energy
  "LightbulbFilament": <LightbulbFilament weight="fill" />,
  "Lightbulb": <Lightbulb weight="fill" />,
  "Lightning": <Lightning weight="fill" />,
  "PresentationChart": <PresentationChart weight="fill" />,
  
  // Climate & Environment
  "Thermometer": <Thermometer weight="fill" />,
  "Fan": <Fan weight="fill" />,
  "Sun": <Sun weight="fill" />,
  "CloudRain": <CloudRain weight="fill" />,
  "Wind": <Wind weight="fill" />,
  "Snowflake": <Snowflake weight="fill" />,
  
  // Security & Safety
  "Lock": <Lock weight="fill" />,
  "Shield": <Shield weight="fill" />,
  "Eye": <Eye weight="fill" />,
  "Camera": <Camera weight="fill" />,
  
  // Water & Garden
  "Drop": <Drop weight="fill" />,
  "FlowerLotus": <FlowerLotus weight="fill" />,
  "TreeEvergreen": <TreeEvergreen weight="fill" />,
  "FlowerTulip": <FlowerTulip weight="fill" />,
  "Leaf": <Leaf weight="fill" />,
  "Bug": <Bug weight="fill" />,
  "Fish": <Fish weight="fill" />,
  
  // Electronics & Tech
  "Plugs": <Plugs weight="fill" />,
  "CircuitBoard": <CircuitBoard weight="fill" />,
  "Wifi": <Wifi weight="fill" />,
  "Monitor": <Monitor weight="fill" />,
  
  // Entertainment & Media
  "Speaker": <Speaker weight="fill" />,
  "MicrophoneStage": <MicrophoneStage weight="fill" />,
  "PhoneX": <PhoneX weight="fill" />,
  "FilmStrip": <FilmStrip weight="fill" />,
  "GameController": <GameController weight="fill" />,
  
  // Utilities & Tools
  "Gear": <Gear weight="fill" />,
  "SquaresFour": <SquaresFour weight="fill" />,
  "Sparkle": <Sparkle weight="fill" />,
  "Brain": <Brain weight="fill" />,
  "MagicWand": <MagicWand weight="fill" />,
  "Heart": <Heart weight="fill" />,
  
  // Time & Notifications
  "Calendar": <Calendar weight="fill" />,
  "Clock": <Clock weight="fill" />,
  "Bell": <Bell weight="fill" />,
  "EnvelopeSimple": <EnvelopeSimple weight="fill" />,
  "MapPin": <MapPin weight="fill" />
};

// Define themed menu sections with consistent naming patterns
export interface MenuSection {
  id: string;
  title: string;
  description: string;
  iconName: string;
  color: 'primary' | 'secondary' | 'accent' | 'muted';
  items: NavItem[];
  collapsible: boolean;
  defaultExpanded: boolean;
}

// Naming pattern conventions:
// - Core/Main sections: Simple, direct names (Overview, Dashboard, Settings)
// - Device categories: Device type + plural (Lights, Switches, Sensors)
// - Room-based: Room name + context (Living Room, Master Bedroom)
// - Feature sections: Action + noun (Smart Groups, Device Discovery)
// - Automation: Descriptive function (Climate Control, Security System)

export const defaultMenuSections: MenuSection[] = [
  {
    id: "core",
    title: "Core Dashboard",
    description: "Essential dashboard functions and overview",
    iconName: "House",
    color: "primary",
    collapsible: false,
    defaultExpanded: true,
    items: [
      {
        title: "Dashboard Overview",
        iconName: "House",
        id: "overview",
        editable: false,
        dashboardType: 'default'
      },
      {
        title: "Smart Groups",
        iconName: "MagicWand",
        id: "smart-groups",
        editable: true,
        dashboardType: 'default'
      },
      {
        title: "Room Navigator",
        iconName: "HouseLine",
        id: "rooms",
        editable: true,
        dashboardType: 'rooms'
      }
    ]
  },
  {
    id: "lighting-energy",
    title: "Lighting & Energy",
    description: "Light controls and energy management",
    iconName: "LightbulbFilament",
    color: "accent",
    collapsible: true,
    defaultExpanded: true,
    items: [
      {
        title: "Smart Lighting",
        iconName: "LightbulbFilament",
        id: "lights",
        editable: true,
        dashboardType: 'default'
      },
      {
        title: "Energy Monitor",
        iconName: "Lightning",
        id: "energy",
        editable: true,
        dashboardType: 'custom'
      },
      {
        title: "Power Outlets",
        iconName: "Plugs",
        id: "switches",
        editable: true,
        dashboardType: 'custom'
      }
    ]
  },
  {
    id: "climate-environment",
    title: "Climate & Environment",
    description: "Temperature, air quality, and environmental controls",
    iconName: "Thermometer",
    color: "secondary",
    collapsible: true,
    defaultExpanded: true,
    items: [
      {
        title: "Climate Control",
        iconName: "Thermometer",
        id: "climate",
        editable: true,
        dashboardType: 'default'
      },
      {
        title: "Ventilation Fans",
        iconName: "Fan",
        id: "fans",
        editable: true,
        dashboardType: 'custom'
      },
      {
        title: "Weather Station",
        iconName: "Sun",
        id: "weather",
        editable: true,
        dashboardType: 'custom'
      }
    ]
  },
  {
    id: "security-safety",
    title: "Security & Safety",
    description: "Home security, locks, and safety systems",
    iconName: "Shield",
    color: "primary",
    collapsible: true,
    defaultExpanded: true,
    items: [
      {
        title: "Security System",
        iconName: "Shield",
        id: "security",
        editable: true,
        dashboardType: 'default'
      },
      {
        title: "Door Locks",
        iconName: "Lock",
        id: "locks",
        editable: true,
        dashboardType: 'custom'
      },
      {
        title: "Camera Network",
        iconName: "Camera",
        id: "cameras",
        editable: true,
        dashboardType: 'custom'
      }
    ]
  },
  {
    id: "water-garden",
    title: "Water & Garden",
    description: "Irrigation, water monitoring, and garden automation",
    iconName: "FlowerLotus",
    color: "accent",
    collapsible: true,
    defaultExpanded: false,
    items: [
      {
        title: "Water Management",
        iconName: "Drop",
        id: "water",
        editable: true,
        dashboardType: 'custom'
      },
      {
        title: "Garden Center",
        iconName: "FlowerLotus",
        id: "garden",
        editable: true,
        dashboardType: 'custom'
      },
      {
        title: "Plant Monitor",
        iconName: "Leaf",
        id: "plants",
        editable: true,
        dashboardType: 'custom'
      }
    ]
  },
  {
    id: "entertainment-media",
    title: "Entertainment & Media",
    description: "Audio, video, and entertainment systems",
    iconName: "Speaker",
    color: "secondary",
    collapsible: true,
    defaultExpanded: false,
    items: [
      {
        title: "Audio System",
        iconName: "Speaker",
        id: "audio",
        editable: true,
        dashboardType: 'custom'
      },
      {
        title: "Media Center",
        iconName: "FilmStrip",
        id: "media",
        editable: true,
        dashboardType: 'custom'
      },
      {
        title: "Gaming Zone",
        iconName: "GameController",
        id: "gaming",
        editable: true,
        dashboardType: 'custom'
      }
    ]
  },
  {
    id: "automation-tools",
    title: "Automation & Tools",
    description: "Smart automation, device discovery, and system tools",
    iconName: "Brain",
    color: "muted",
    collapsible: true,
    defaultExpanded: false,
    items: [
      {
        title: "Device Discovery",
        iconName: "Sparkle",
        id: "device-discovery",
        editable: true,
        dashboardType: 'default'
      },
      {
        title: "Smart Grouping",
        iconName: "Brain",
        id: "intelligent-grouping",
        editable: true,
        dashboardType: 'default'
      },
      {
        title: "Analytics Hub",
        iconName: "PresentationChart",
        id: "device-analytics",
        editable: true,
        dashboardType: 'default'
      },
      {
        title: "Card Templates",
        iconName: "SquaresFour",
        id: "templates",
        editable: true,
        dashboardType: 'default'
      }
    ]
  },
  {
    id: "system-settings",
    title: "System & Settings",
    description: "System configuration and dashboard settings",
    iconName: "Gear",
    color: "muted",
    collapsible: false,
    defaultExpanded: true,
    items: [
      {
        title: "Dashboard Settings",
        iconName: "Gear",
        id: "settings",
        editable: false,
        dashboardType: 'default'
      }
    ]
  }
];

// Color mapping for sections
const sectionColorMap = {
  primary: "border-primary/20 bg-primary/5",
  secondary: "border-secondary/20 bg-secondary/5", 
  accent: "border-accent/20 bg-accent/5",
  muted: "border-muted-foreground/20 bg-muted/5"
};

const sectionHeaderColorMap = {
  primary: "text-primary",
  secondary: "text-secondary-foreground",
  accent: "text-accent-foreground", 
  muted: "text-muted-foreground"
};

interface ThemedMenuSectionsProps {
  onNavigate: (id: string) => void;
  activeItem?: string;
  isEditMode?: boolean;
  onRemoveItem?: (id: string) => void;
}

interface CollapsibleSectionProps {
  section: MenuSection;
  isExpanded: boolean;
  onToggle: () => void;
  activeItem: string;
  isEditMode: boolean;
  onNavigate: (id: string) => void;
  onRemoveItem?: (id: string) => void;
}

function CollapsibleSection({ 
  section, 
  isExpanded, 
  onToggle, 
  activeItem, 
  isEditMode, 
  onNavigate,
  onRemoveItem 
}: CollapsibleSectionProps) {
  return (
    <div className={cn(
      "rounded-lg border-2 transition-all duration-200",
      sectionColorMap[section.color]
    )}>
      {/* Section Header */}
      <div 
        className={cn(
          "flex items-center gap-3 p-3 cursor-pointer hover:bg-background/50 rounded-t-lg transition-colors",
          !section.collapsible && "cursor-default hover:bg-transparent",
          isExpanded && section.collapsible && "border-b border-border/50"
        )}
        onClick={section.collapsible ? onToggle : undefined}
      >
        <div className={cn("text-lg", sectionHeaderColorMap[section.color])}>
          {themedIconMap[section.iconName] || <SquaresFour weight="fill" />}
        </div>
        <div className="flex-1">
          <h3 className={cn("font-semibold text-sm", sectionHeaderColorMap[section.color])}>
            {section.title}
          </h3>
          <p className="text-xs text-muted-foreground line-clamp-1">
            {section.description}
          </p>
        </div>
        {section.collapsible && (
          <div className={cn(
            "transition-transform duration-200",
            isExpanded ? "rotate-180" : "rotate-0"
          )}>
            <DotsThreeVertical className="h-4 w-4 rotate-90" />
          </div>
        )}
      </div>

      {/* Section Items */}
      {(isExpanded || !section.collapsible) && (
        <div className="p-1 space-y-1">
          {section.items.map((item) => (
            <Button
              key={item.id}
              variant={activeItem === item.id && !isEditMode ? "secondary" : "ghost"}
              className={cn(
                "flex justify-start gap-3 px-3 py-2 h-9 w-full text-sm",
                activeItem === item.id && !isEditMode
                  ? "bg-secondary text-secondary-foreground font-medium" 
                  : "hover:bg-background/50"
              )}
              onClick={() => !isEditMode && onNavigate(item.id)}
            >
              <span className="text-base opacity-80">
                {themedIconMap[item.iconName] || <SquaresFour weight="fill" />}
              </span>
              <span className="flex-1 text-left">{item.title}</span>
              {isEditMode && item.editable !== false && (
                <div className="ml-auto flex gap-1 items-center">
                  <MenuItemEditor item={item} />
                  {item.id !== 'overview' && item.id !== 'settings' && onRemoveItem && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-5 w-5 text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveItem(item.id);
                      }}
                    >
                      <Trash className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              )}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ThemedMenuSections({ 
  onNavigate, 
  activeItem = "overview", 
  isEditMode = false,
  onRemoveItem 
}: ThemedMenuSectionsProps) {
  const [menuSections, setMenuSections] = useKV<MenuSection[]>("themed-menu-sections", defaultMenuSections);
  const [expandedSections, setExpandedSections] = useKV<Record<string, boolean>>(
    "expanded-menu-sections", 
    defaultMenuSections.reduce((acc, section) => ({
      ...acc,
      [section.id]: section.defaultExpanded
    }), {})
  );
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", []);

  const handleToggleSection = useCallback((sectionId: string) => {
    setExpandedSections(current => ({
      ...current,
      [sectionId]: !current[sectionId]
    }));
  }, [setExpandedSections]);

  const handleRemoveItem = useCallback((itemId: string) => {
    try {
      // Update themed sections
      setMenuSections(current => 
        current.map(section => ({
          ...section,
          items: section.items.filter(item => item.id !== itemId)
        }))
      );
      
      // Also update traditional menu items if they exist
      setNavItems(current => current.filter(item => item.id !== itemId));
      
      onRemoveItem?.(itemId);
      toast.success(`Removed item from menu`);
    } catch (error) {
      console.error('Error removing menu item:', error);
      toast.error('Failed to remove menu item');
    }
  }, [setMenuSections, setNavItems, onRemoveItem]);

  return (
    <ErrorBoundary>
      <div className="space-y-3 p-2">
        {menuSections.map((section) => (
          <CollapsibleSection
            key={section.id}
            section={section}
            isExpanded={expandedSections[section.id] ?? section.defaultExpanded}
            onToggle={() => handleToggleSection(section.id)}
            activeItem={activeItem}
            isEditMode={isEditMode}
            onNavigate={onNavigate}
            onRemoveItem={handleRemoveItem}
          />
        ))}
        
        {isEditMode && (
          <div className="mt-6 p-3 border-2 border-dashed border-muted-foreground/30 rounded-lg">
            <div className="text-center text-muted-foreground">
              <Sparkle className="h-6 w-6 mx-auto mb-2" />
              <p className="text-sm font-medium">Themed Menu Sections</p>
              <p className="text-xs">Items are organized by function and theme</p>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}