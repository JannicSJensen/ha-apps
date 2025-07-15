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
  MagicWand
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { useState, DragEvent } from "react";

import { DashboardLayoutSettings, defaultLayoutSettings } from "@/lib/types";

export type NavItem = {
  title: string;
  iconName: string;
  id: string;
  editable?: boolean;
  dashboardType?: 'default' | 'rooms' | 'custom';
  layoutSettings?: DashboardLayoutSettings;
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
  "SquaresFour": <SquaresFour weight="fill" />,
  "Sparkle": <Sparkle weight="fill" />,
  "Brain": <Brain weight="fill" />,
  "MagicWand": <MagicWand weight="fill" />
};

// Default navigation items that will be used if no custom menu exists
const defaultNavItems: NavItem[] = [
  {
    title: "Overview",
    iconName: "House",
    id: "overview",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Rooms",
    iconName: "HouseLine",
    id: "rooms",
    editable: false,
    dashboardType: 'rooms'
  },
  {
    title: "Device Discovery",
    iconName: "Sparkle",
    id: "device-discovery",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Smart Grouping",
    iconName: "Brain",
    id: "intelligent-grouping",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Analytics",
    iconName: "PresentationChart",
    id: "device-analytics",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Lights",
    iconName: "LightbulbFilament",
    id: "lights",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Climate",
    iconName: "Thermometer",
    id: "climate",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Security",
    iconName: "Lock",
    id: "security",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Templates",
    iconName: "SquaresFour",
    id: "templates",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Fans",
    iconName: "Fan",
    id: "fans",
    editable: true,
    dashboardType: 'custom'
  },
  {
    title: "Energy",
    iconName: "PresentationChart",
    id: "energy",
    editable: true,
    dashboardType: 'custom'
  },
  {
    title: "Switches",
    iconName: "Plugs",
    id: "switches",
    editable: true,
    dashboardType: 'custom'
  },
  {
    title: "Water",
    iconName: "Drop",
    id: "water",
    editable: true,
    dashboardType: 'custom'
  },
  {
    title: "Bedroom",
    iconName: "Bed",
    id: "bedroom",
    editable: true,
    dashboardType: 'rooms'
  },
  {
    title: "Garden",
    iconName: "FlowerLotus",
    id: "garden",
    editable: true,
    dashboardType: 'custom'
  },
  {
    title: "Drag & Drop Test",
    iconName: "MagicWand",
    id: "drag-drop-test",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Full Drag Test",
    iconName: "MagicWand",
    id: "drag-drop-test-full",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Settings",
    iconName: "Gear",
    id: "settings",
    editable: false,
    dashboardType: 'default'
  },
];

interface SidebarProps {
  onNavigate: (id: string) => void;
  activeItem?: string;
  isEditMode?: boolean;
  setEditMode?: (isEditing: boolean) => void;
}

interface DraggableItemProps {
  item: NavItem;
  index: number;
  activeItem: string;
  isEditMode: boolean;
  onNavigate: (id: string) => void;
  onRemove: (id: string) => void;
  onDragStart: (index: number) => void;
  onDragEnd: () => void;
  onDragOver: (index: number) => void;
  draggedIndex: number | null;
}

function DraggableItem({ 
  item, 
  index, 
  activeItem, 
  isEditMode, 
  onNavigate, 
  onRemove,
  onDragStart,
  onDragEnd,
  onDragOver,
  draggedIndex
}: DraggableItemProps) {
  const isDragging = draggedIndex === index;
  const isDragTarget = draggedIndex !== null && draggedIndex !== index;
  const canDrag = isEditMode && item.id !== 'overview' && item.id !== 'settings';

  const handleDragStart = (e: DragEvent) => {
    if (!canDrag) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
    onDragStart(index);
  };

  const handleDragOver = (e: DragEvent) => {
    if (!canDrag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    onDragOver(index);
  };

  const handleDragEnd = () => {
    onDragEnd();
  };

  const handleDrop = (e: DragEvent) => {
    if (!canDrag) return;
    e.preventDefault();
    onDragEnd();
  };

  const handleNavigation = (id: string) => {
    if (!isEditMode) {
      onNavigate(id);
    }
  };

  const getEditButtons = (item: NavItem) => {
    if (!isEditMode) return null;
    
    // Core sections that should never be deleted
    const coreSections = ['overview', 'settings'];
    const allowDeletion = !coreSections.includes(item.id);
    
    return allowDeletion ? (
      <div className="ml-auto flex gap-1 items-center">
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-6 w-6 text-muted-foreground hover:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(item.id);
          }}
        >
          <Trash className="h-3 w-3" />
        </Button>
      </div>
    ) : null;
  };

  return (
    <div
      draggable={canDrag}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDrop={handleDrop}
      className={cn(
        "draggable-item transition-all duration-200 rounded-lg",
        isDragging && "dragging",
        isDragTarget && "drag-over",
        canDrag && "menu-drop-active"
      )}
    >
      <div className={cn(
        canDrag && "menu-drop-indicator"
      )} />
      
      <Button
        variant={activeItem === item.id && !isEditMode ? "secondary" : "ghost"}
        className={cn(
          "flex justify-start gap-3 px-3 py-2 h-10 w-full relative",
          activeItem === item.id && !isEditMode
            ? "bg-secondary text-secondary-foreground font-medium" 
            : "hover:bg-secondary/50",
          canDrag && "border border-dashed border-muted-foreground/50",
          canDrag && "hover:border-primary/50 transition-colors"
        )}
        onClick={() => handleNavigation(item.id)}
      >
        <span className="text-xl">
          {iconMap[item.iconName] || <SquaresFour weight="fill" />}
        </span>
        <span className="flex-1 text-left">{item.title}</span>
        {getEditButtons(item)}
        {canDrag && (
          <div className="drag-handle">
            <DotsThreeVertical className="h-4 w-4" />
          </div>
        )}
      </Button>
      
      <div className={cn(
        canDrag && "menu-drop-indicator"
      )} />
    </div>
  );
}

export function Sidebar({ onNavigate, activeItem = "overview", isEditMode = false, setEditMode }: SidebarProps) {
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", defaultNavItems);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleRemoveItem = (id: string) => {
    setNavItems(current => current.filter(item => item.id !== id));
    toast.success(`Removed ${id} from menu`);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (index: number) => {
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      const newItems = [...navItems];
      const draggedItem = newItems[draggedIndex];
      
      // Remove dragged item from its current position
      newItems.splice(draggedIndex, 1);
      
      // Insert it at the new position
      newItems.splice(dragOverIndex, 0, draggedItem);
      
      setNavItems(newItems);
      toast.success(`Moved ${draggedItem.title} to position ${dragOverIndex + 1}`);
    }
    
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <nav className="flex flex-col gap-1 p-2">
      <div className="flex flex-col gap-1 w-full">
        {navItems.map((item, index) => (
          <DraggableItem
            key={item.id}
            item={item}
            index={index}
            activeItem={activeItem}
            isEditMode={isEditMode}
            onNavigate={onNavigate}
            onRemove={handleRemoveItem}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            draggedIndex={draggedIndex}
          />
        ))}
      </div>
    </nav>
  );
}