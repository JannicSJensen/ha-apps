import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useKV } from '@github/spark/hooks';
import { SquaresFour, List, PencilSimple } from "@phosphor-icons/react";
import { Sidebar } from "./Sidebar";
import { ThemedMenuSections } from "./ThemedMenuSections";
import { ErrorBoundary } from "./ErrorBoundary";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useCallback, memo } from "react";

interface MenuLayoutSwitcherProps {
  onNavigate: (id: string) => void;
  activeItem?: string;
}

export const MenuLayoutSwitcher = memo(function MenuLayoutSwitcher({ 
  onNavigate, 
  activeItem = "overview" 
}: MenuLayoutSwitcherProps) {
  const [menuLayout, setMenuLayout] = useKV<'traditional' | 'themed'>('menu-layout', 'traditional');
  const [isEditMode, setIsEditMode] = useKV<boolean>('menu-edit-mode', false);

  console.log('MenuLayoutSwitcher render - layout:', menuLayout, 'editMode:', isEditMode);

  const handleLayoutChange = useCallback((newLayout: 'traditional' | 'themed') => {
    try {
      console.log('Changing layout to:', newLayout);
      setMenuLayout(newLayout);
      toast.success(`Switched to ${newLayout} menu layout`);
    } catch (error) {
      console.error('Error switching menu layout:', error);
      toast.error('Failed to switch menu layout');
    }
  }, [setMenuLayout]);

  const handleEditModeToggle = useCallback(() => {
    try {
      console.log('Toggling edit mode, current:', isEditMode);
      setIsEditMode(current => !current);
      const newMode = !isEditMode;
      toast.success(newMode ? 'Edit mode enabled' : 'Edit mode disabled');
    } catch (error) {
      console.error('Error toggling edit mode:', error);
      toast.error('Failed to toggle edit mode');
    }
  }, [isEditMode, setIsEditMode]);

  const handleRemoveItem = useCallback((itemId: string) => {
    console.log('Removing item:', itemId);
  }, []);

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-full">
        {/* Menu Controls */}
        <div className="flex flex-col gap-2 p-2 border-b border-border/50">
          {/* Layout Switcher */}
          <Tabs value={menuLayout} onValueChange={handleLayoutChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-8">
              <TabsTrigger value="themed" className="text-xs flex items-center gap-1">
                <SquaresFour className="h-3 w-3" />
                Themed
              </TabsTrigger>
              <TabsTrigger value="traditional" className="text-xs flex items-center gap-1">
                <List className="h-3 w-3" />
                List
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Edit Mode Toggle */}
          <Button
            variant={isEditMode ? "secondary" : "outline"}
            size="sm"
            onClick={handleEditModeToggle}
            className={cn(
              "h-8 text-xs transition-all duration-200",
              isEditMode && "bg-secondary text-secondary-foreground shadow-sm"
            )}
          >
            <PencilSimple className="h-3 w-3 mr-1" />
            {isEditMode ? 'Done Editing' : 'Edit Menu'}
          </Button>
        </div>

        {/* Menu Content */}
        <div className="flex-1 overflow-y-auto">
          {menuLayout === 'themed' ? (
            <ThemedMenuSections
              onNavigate={onNavigate}
              activeItem={activeItem}
              isEditMode={isEditMode}
              onRemoveItem={handleRemoveItem}
            />
          ) : (
            <Sidebar
              onNavigate={onNavigate}
              activeItem={activeItem}
              isEditMode={isEditMode}
              setEditMode={setIsEditMode}
            />
          )}
        </div>

        {/* Theme Indicator */}
        <div className="p-2 border-t border-border/50 bg-muted/10">
          <div className="text-xs text-muted-foreground text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              {menuLayout === 'themed' ? (
                <>
                  <SquaresFour className="h-3 w-3" />
                  <span>Themed Layout</span>
                </>
              ) : (
                <>
                  <List className="h-3 w-3" />
                  <span>Traditional Layout</span>
                </>
              )}
            </div>
            <p className="line-clamp-1">
              {menuLayout === 'themed' 
                ? 'Organized by function and category'
                : 'Simple flat menu structure'
              }
            </p>
          </div>
        </div>

        {/* Edit Mode Info */}
        {isEditMode && (
          <div className="p-2 border-t border-border/50 bg-muted/20">
            <div className="text-xs text-muted-foreground text-center">
              <p className="mb-1">✏️ Edit Mode Active</p>
              <p className="line-clamp-2">
                {menuLayout === 'themed' 
                  ? 'Edit items within each themed section'
                  : 'Drag to reorder • Edit or delete items'
                }
              </p>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
});