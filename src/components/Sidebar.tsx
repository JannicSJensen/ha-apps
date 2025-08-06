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
import { useCallback, memo } from "react";
import { useDragAndDrop } from "@/hooks/useDragAndDrop";
import { ErrorBoundary } from "./ErrorBoundary";
import { MenuItemEditor } from "./MenuItemEditor";
import { 
  usePerformanceMonitor, 
  PerformanceProfiler,
  useMemoryLeakDetector 
} from "../hooks";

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
export const defaultNavItems: NavItem[] = [
  {
    title: "Overview",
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
    title: "Rooms",
    iconName: "HouseLine",
    id: "rooms",
    editable: true,
    dashboardType: 'rooms'
  },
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
    title: "Analytics",
    iconName: "PresentationChart",
    id: "device-analytics",
    editable: true,
    dashboardType: 'default'
  },
  {
    title: "Lights",
    iconName: "LightbulbFilament",
    id: "lights",
    editable: true,
    dashboardType: 'default'
  },
  {
    title: "Climate",
    iconName: "Thermometer",
    id: "climate",
    editable: true,
    dashboardType: 'default'
  },
  {
    title: "Security",
    iconName: "Lock",
    id: "security",
    editable: true,
    dashboardType: 'default'
  },
  {
    title: "Templates",
    iconName: "SquaresFour",
    id: "templates",
    editable: true,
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
    editable: true,
    dashboardType: 'default'
  },
  {
    title: "Full Drag Test",
    iconName: "MagicWand",
    id: "drag-drop-test-full",
    editable: true,
    dashboardType: 'default'
  },
  {
    title: "Connection Test",
    iconName: "Plugs",
    id: "connection-test",
    editable: false,
    dashboardType: 'default'
  },
  {
    title: "Connection Debug",
    iconName: "Gear",
    id: "connection-debug",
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
  dragProps: any;
}

function DraggableItem({ 
  item, 
  index, 
  activeItem, 
  isEditMode, 
  onNavigate, 
  onRemove,
  dragProps
}: DraggableItemProps) {
  const isDragging = dragProps['data-dragging'];
  const isDragTarget = dragProps['data-drag-target'];
  const canDrag = isEditMode && item.id !== 'overview' && item.id !== 'settings' && item.id !== 'connection-test';

  const handleNavigation = (id: string) => {
    if (!isEditMode) {
      onNavigate(id);
    }
  };

  const getEditButtons = (item: NavItem) => {
    if (!isEditMode) return null;
    
    // Core sections that should never be deleted
    const coreSections = ['overview', 'settings', 'connection-test'];
    const allowDeletion = !coreSections.includes(item.id);
    const allowEditing = item.editable !== false; // Allow editing unless explicitly false
    
    return (
      <div className="ml-auto flex gap-1 items-center">
        {allowEditing && (
          <MenuItemEditor item={item} />
        )}
        {allowDeletion && (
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
        )}
      </div>
    );
  };

  return (
    <ErrorBoundary>
      <div
        {...dragProps}
        className={cn(
          "draggable-item transition-all duration-200 rounded-lg",
          dragProps.className,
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
          disabled={isDragging}
        >
          <span className="text-xl">
            {iconMap[item.iconName] || <SquaresFour weight="fill" />}
          </span>
          <span className="flex-1 text-left">{item.title}</span>
          {getEditButtons(item)}
          {canDrag && (
            <div className="drag-handle cursor-grab active:cursor-grabbing">
              <DotsThreeVertical className="h-4 w-4" />
            </div>
          )}
        </Button>
        
        <div className={cn(
          canDrag && "menu-drop-indicator"
        )} />
      </div>
    </ErrorBoundary>
  );
}

export const Sidebar = memo(function Sidebar({ 
  onNavigate, 
  activeItem = "overview", 
  isEditMode = false, 
  setEditMode 
}: SidebarProps) {
  // Performance monitoring
  usePerformanceMonitor('Sidebar', {
    maxRenders: 20,
    timeWindow: 5000,
    enableLogging: false
  });
  
  // Memory leak detection
  useMemoryLeakDetector('Sidebar');
  
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", defaultNavItems);

  // Reset function to restore default menu items
  const resetToDefaultMenu = useCallback(() => {
    setNavItems(defaultNavItems);
    toast.success('Menu items reset to default');
  }, [setNavItems]);

  console.log('Sidebar render - activeItem:', activeItem, 'isEditMode:', isEditMode);
  console.log('Current navItems count:', navItems.length);

  // Auto-restore default items if menu is empty
  if (navItems.length === 0) {
    console.log('Menu items empty, restoring defaults...');
    setNavItems(defaultNavItems);
  }

  const handleRemoveItem = useCallback((id: string) => {
    try {
      setNavItems(current => current.filter(item => item.id !== id));
      toast.success(`Removed ${id} from menu`);
    } catch (error) {
      console.error('Error removing menu item:', error);
      toast.error('Failed to remove menu item');
    }
  }, [setNavItems]);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    try {
      if (fromIndex === toIndex) return;
      
      const newItems = [...navItems];
      const [movedItem] = newItems.splice(fromIndex, 1);
      newItems.splice(toIndex, 0, movedItem);
      
      setNavItems(newItems);
      toast.success(`Moved ${movedItem.title} to position ${toIndex + 1}`);
    } catch (error) {
      console.error('Error reordering menu items:', error);
      toast.error('Failed to reorder menu items');
    }
  }, [navItems, setNavItems]);

  const { getDragProps } = useDragAndDrop({
    onReorder: handleReorder,
    canDrag: (index) => {
      const item = navItems[index];
      return isEditMode && item && item.id !== 'overview' && item.id !== 'settings' && item.id !== 'connection-test';
    },
    onError: (error) => {
      console.error('Menu drag and drop error:', error);
      toast.error('Drag operation failed');
    }
  });

  return (
    <ErrorBoundary>
      <PerformanceProfiler id="Sidebar">
        <nav className="flex flex-col gap-1 p-2">
          {/* Debug info and reset button for empty menu */}
          {navItems.length === 0 && (
            <div className="p-4 border border-destructive/20 bg-destructive/5 rounded-lg mb-4">
              <p className="text-sm text-destructive mb-2">Menu items are missing</p>
              <Button
                onClick={resetToDefaultMenu}
                size="sm"
                variant="destructive"
                className="w-full"
              >
                Restore Default Menu
              </Button>
            </div>
          )}
          
          <div className="flex flex-col gap-1 w-full">
            {navItems.map((item, index) => (
              <DraggableItem
                key={`${item.id}-${index}`} // More stable key
                item={item}
                index={index}
                activeItem={activeItem}
                isEditMode={isEditMode}
                onNavigate={onNavigate}
                onRemove={handleRemoveItem}
                dragProps={getDragProps(index)}
              />
            ))}
          </div>
        </nav>
      </PerformanceProfiler>
    </ErrorBoundary>
  );
});