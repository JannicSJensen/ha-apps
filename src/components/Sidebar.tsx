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
  Trash
} from "@phosphor-icons/react";

export type NavItem = {
  title: string;
  iconName: string;
  id: string;
  editable?: boolean;
};

// Map of available icons to use
export const iconMap: Record<string, JSX.Element> = {
  "House": <House weight="fill" />,
  "HouseLine": <HouseLine weight="fill" />,
  "LightbulbFilament": <LightbulbFilament weight="fill" />,
  "Thermometer": <Thermometer weight="fill" />,
  "Lock": <Lock weight="fill" />,
  "Fan": <Fan weight="fill" />,
  "PresentationChart": <PresentationChart weight="fill" />,
  "Plugs": <Plugs weight="fill" />,
  "Drop": <Drop weight="fill" />,
  "Bed": <Bed weight="fill" />,
  "FlowerLotus": <FlowerLotus weight="fill" />,
  "Gear": <Gear weight="fill" />,
  "SquaresFour": <SquaresFour weight="fill" />
};

// Default navigation items that will be used if no custom menu exists
const defaultNavItems: NavItem[] = [
  {
    title: "Overview",
    iconName: "House",
    id: "overview",
    editable: false
  },
  {
    title: "Rooms",
    iconName: "HouseLine",
    id: "rooms",
    editable: false
  },
  {
    title: "Lights",
    iconName: "LightbulbFilament",
    id: "lights",
    editable: false
  },
  {
    title: "Climate",
    iconName: "Thermometer",
    id: "climate",
    editable: false
  },
  {
    title: "Security",
    iconName: "Lock",
    id: "security",
    editable: false
  },
  {
    title: "Templates",
    iconName: "SquaresFour",
    id: "templates",
    editable: false
  },
  {
    title: "Fans",
    iconName: "Fan",
    id: "fans",
    editable: true
  },
  {
    title: "Energy",
    iconName: "PresentationChart",
    id: "energy",
    editable: true
  },
  {
    title: "Switches",
    iconName: "Plugs",
    id: "switches",
    editable: true
  },
  {
    title: "Water",
    iconName: "Drop",
    id: "water",
    editable: true
  },
  {
    title: "Bedroom",
    iconName: "Bed",
    id: "bedroom",
    editable: true
  },
  {
    title: "Garden",
    iconName: "FlowerLotus",
    id: "garden",
    editable: true
  },
  {
    title: "Settings",
    iconName: "Gear",
    id: "settings",
    editable: false
  },
];

interface SidebarProps {
  onNavigate: (id: string) => void;
  activeItem?: string;
  isEditMode?: boolean;
  setEditMode?: (isEditing: boolean) => void;
}

export function Sidebar({ onNavigate, activeItem = "overview", isEditMode = false, setEditMode }: SidebarProps) {
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", defaultNavItems);
  
  const handleNavigation = (id: string) => {
    if (!isEditMode) {
      onNavigate(id);
    }
  };

  const handleRemoveItem = (id: string) => {
    setNavItems(current => current.filter(item => item.id !== id));
  };

  const getEditButtons = (item: NavItem) => {
    if (!isEditMode || !item.editable) return null;
    
    return (
      <div className="ml-auto flex gap-1">
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-6 w-6 text-muted-foreground hover:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            handleRemoveItem(item.id);
          }}
        >
          <Trash className="h-3 w-3" />
        </Button>
      </div>
    );
  };

  return (
    <nav className="flex flex-col gap-1 p-2">
      {navItems.map((item) => (
        <Button
          key={item.id}
          variant={activeItem === item.id && !isEditMode ? "secondary" : "ghost"}
          className={cn(
            "flex justify-start gap-3 px-3 py-2 h-10 w-full",
            activeItem === item.id && !isEditMode
              ? "bg-secondary text-secondary-foreground font-medium" 
              : "hover:bg-secondary/50",
            isEditMode && item.editable && "border border-dashed border-muted-foreground/50"
          )}
          onClick={() => handleNavigation(item.id)}
        >
          <span className="text-xl">
            {iconMap[item.iconName] || <SquaresFour weight="fill" />}
          </span>
          <span>{item.title}</span>
          {getEditButtons(item)}
        </Button>
      ))}
    </nav>
  );
}