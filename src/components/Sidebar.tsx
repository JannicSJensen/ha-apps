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
import { 
  DndContext, 
  DragEndEvent, 
  DragOverlay, 
  DragStartEvent, 
  PointerSensor, 
  useSensor, 
  useSensors,
  closestCenter
} from '@dnd-kit/core';
import { 
  SortableContext, 
  useSortable, 
  verticalListSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from "sonner";
import { useState } from "react";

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

interface SortableItemProps {
  item: NavItem;
  index: number;
  activeItem: string;
  isEditMode: boolean;
  onNavigate: (id: string) => void;
  onRemove: (id: string) => void;
}

function SortableItem({ item, index, activeItem, isEditMode, onNavigate, onRemove }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: item.id,
    disabled: !isEditMode || item.id === 'overview' || item.id === 'settings'
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1000 : 'auto',
    opacity: isDragging ? 0.5 : 1,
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
      ref={setNodeRef}
      style={style}
      className={cn(
        "draggable-item transition-all duration-200",
        isDragging && "dragging",
        isEditMode && item.id !== 'overview' && item.id !== 'settings' && "menu-drop-active"
      )}
    >
      <div className={cn(
        isEditMode && item.id !== 'overview' && item.id !== 'settings' && "menu-drop-indicator"
      )} />
      
      <Button
        variant={activeItem === item.id && !isEditMode ? "secondary" : "ghost"}
        className={cn(
          "flex justify-start gap-3 px-3 py-2 h-10 w-full",
          activeItem === item.id && !isEditMode
            ? "bg-secondary text-secondary-foreground font-medium" 
            : "hover:bg-secondary/50",
          isEditMode && item.id !== 'overview' && item.id !== 'settings' && "border border-dashed border-muted-foreground/50",
          isEditMode && item.id !== 'overview' && item.id !== 'settings' && "hover:border-primary/50 transition-colors"
        )}
        onClick={() => handleNavigation(item.id)}
      >
        <span className="text-xl">
          {iconMap[item.iconName] || <SquaresFour weight="fill" />}
        </span>
        <span>{item.title}</span>
        {getEditButtons(item)}
        {isEditMode && item.id !== 'overview' && item.id !== 'settings' && (
          <div 
            {...listeners}
            {...attributes}
            className="ml-auto drag-handle"
          >
            <DotsThreeVertical className="h-4 w-4" />
          </div>
        )}
      </Button>
      
      <div className={cn(
        isEditMode && item.id !== 'overview' && item.id !== 'settings' && "menu-drop-indicator"
      )} />
    </div>
  );
}

export function Sidebar({ onNavigate, activeItem = "overview", isEditMode = false, setEditMode }: SidebarProps) {
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", defaultNavItems);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleRemoveItem = (id: string) => {
    setNavItems(current => current.filter(item => item.id !== id));
    toast.success(`Removed ${id} from menu`);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    if (active.id !== over.id) {
      setNavItems((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        
        const newItems = arrayMove(items, oldIndex, newIndex);
        
        const draggedItem = items.find(item => item.id === active.id);
        if (draggedItem) {
          toast.success(`Moved ${draggedItem.title} to position ${newIndex + 1}`);
        }
        
        return newItems;
      });
    }
    
    setActiveId(null);
  };

  const sortableItems = navItems.map(item => item.id);
  const draggedItem = activeId ? navItems.find(item => item.id === activeId) : null;

  return (
    <nav className="flex flex-col gap-1 p-2">
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={sortableItems} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-1 w-full">
            {navItems.map((item, index) => (
              <SortableItem
                key={item.id}
                item={item}
                index={index}
                activeItem={activeItem}
                isEditMode={isEditMode}
                onNavigate={onNavigate}
                onRemove={handleRemoveItem}
              />
            ))}
          </div>
        </SortableContext>
        
        <DragOverlay>
          {draggedItem && (
            <div className="draggable-item dragging">
              <Button
                variant="secondary"
                className="flex justify-start gap-3 px-3 py-2 h-10 w-full shadow-lg"
              >
                <span className="text-xl">
                  {iconMap[draggedItem.iconName] || <SquaresFour weight="fill" />}
                </span>
                <span>{draggedItem.title}</span>
              </Button>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </nav>
  );
}