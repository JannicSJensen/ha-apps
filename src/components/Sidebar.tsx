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
  DotsThreeVertical
} from "@phosphor-icons/react";
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { toast } from "sonner";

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
  "SquaresFour": <SquaresFour weight="fill" />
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

export function Sidebar({ onNavigate, activeItem = "overview", isEditMode = false, setEditMode }: SidebarProps) {
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", defaultNavItems);
  
  const handleNavigation = (id: string) => {
    if (!isEditMode) {
      onNavigate(id);
    }
  };

  const handleRemoveItem = (id: string) => {
    setNavItems(current => current.filter(item => item.id !== id));
    toast.success(`Removed ${id} from menu`);
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    
    // If there's no destination or the item was dropped back in the same spot, do nothing
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return;
    }

    // Find the item that was dragged
    const draggedItem = navItems.find(item => item.id === draggableId);
    if (!draggedItem) return;

    setNavItems(current => {
      const newItems = Array.from(current);
      // Remove the dragged item
      const [removed] = newItems.splice(source.index, 1);
      // Insert at the new position
      newItems.splice(destination.index, 0, removed);
      return newItems;
    });

    toast.success(`Moved ${draggedItem.title} to position ${destination.index + 1}`);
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
            handleRemoveItem(item.id);
          }}
        >
          <Trash className="h-3 w-3" />
        </Button>
      </div>
    ) : null;
  };

  return (
    <nav className="flex flex-col gap-1 p-2">
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="menu-items">
          {(provided, snapshot) => (
            <div 
              className={cn(
                "flex flex-col gap-1 w-full",
                snapshot.isDraggingOver && "bg-secondary/20 rounded-md p-1 -m-1"
              )}
              ref={provided.innerRef}
              {...provided.droppableProps}
            >
              {navItems.map((item, index) => (
                <Draggable 
                  key={item.id} 
                  draggableId={item.id} 
                  index={index}
                  isDragDisabled={!isEditMode || item.id === 'overview' || item.id === 'settings'}
                >
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={cn(
                        "draggable-item transition-all duration-200",
                        snapshot.isDragging && "dragging",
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
                            {...provided.dragHandleProps} 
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
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </nav>
  );
}