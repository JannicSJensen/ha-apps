import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
  SquaresFour
} from "@phosphor-icons/react";

type NavItem = {
  title: string;
  icon: JSX.Element;
  id: string;
};

const navItems: NavItem[] = [
  {
    title: "Overview",
    icon: <House weight="fill" />,
    id: "overview",
  },
  {
    title: "Rooms",
    icon: <HouseLine weight="fill" />,
    id: "rooms",
  },
  {
    title: "Lights",
    icon: <LightbulbFilament weight="fill" />,
    id: "lights",
  },
  {
    title: "Climate",
    icon: <Thermometer weight="fill" />,
    id: "climate",
  },
  {
    title: "Security",
    icon: <Lock weight="fill" />,
    id: "security",
  },
  {
    title: "Templates",
    icon: <SquaresFour weight="fill" />,
    id: "templates",
  },
  {
    title: "Fans",
    icon: <Fan weight="fill" />,
    id: "fans",
  },
  {
    title: "Energy",
    icon: <PresentationChart weight="fill" />,
    id: "energy",
  },
  {
    title: "Switches",
    icon: <Plugs weight="fill" />,
    id: "switches",
  },
  {
    title: "Water",
    icon: <Drop weight="fill" />,
    id: "water",
  },
  {
    title: "Bedroom",
    icon: <Bed weight="fill" />,
    id: "bedroom",
  },
  {
    title: "Garden",
    icon: <FlowerLotus weight="fill" />,
    id: "garden",
  },
  {
    title: "Settings",
    icon: <Gear weight="fill" />,
    id: "settings",
  },
];

interface SidebarProps {
  onNavigate: (id: string) => void;
  activeItem?: string;
}

export function Sidebar({ onNavigate, activeItem = "overview" }: SidebarProps) {
  const handleNavigation = (id: string) => {
    onNavigate(id);
  };

  return (
    <nav className="flex flex-col gap-1 p-2">
      {navItems.map((item) => (
        <Button
          key={item.id}
          variant={activeItem === item.id ? "secondary" : "ghost"}
          className={cn(
            "flex justify-start gap-3 px-3 py-2 h-10 w-full",
            activeItem === item.id 
              ? "bg-secondary text-secondary-foreground font-medium" 
              : "hover:bg-secondary/50"
          )}
          onClick={() => handleNavigation(item.id)}
        >
          <span className="text-xl">
            {item.icon}
          </span>
          <span>{item.title}</span>
        </Button>
      ))}
    </nav>
  );
}