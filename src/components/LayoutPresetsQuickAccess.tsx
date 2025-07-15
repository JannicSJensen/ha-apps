import { useState, useEffect } from "react";
import { useKV } from "@github/spark/hooks";
import { LayoutPreset } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { LayoutIcon } from "@phosphor-icons/react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { NavItem } from "./Sidebar";

// Mini preview component for dropdown
function MiniLayoutPreview({ preset }: { preset: LayoutPreset }) {
  const { settings } = preset;
  
  const getGridClass = () => {
    switch (settings.gridCols.md) {
      case 1: return 'grid-cols-1';
      case 2: return 'grid-cols-2';
      case 3: return 'grid-cols-3';
      case 4: return 'grid-cols-4';
      default: return 'grid-cols-2';
    }
  };

  const getGapClass = () => {
    switch (settings.gapSize) {
      case 'small': return 'gap-0.5';
      case 'large': return 'gap-1';
      default: return 'gap-0.5';
    }
  };

  const cardHeight = settings.cardSize === 'compact' ? 'h-2' : 
                    settings.cardSize === 'large' ? 'h-3' : 'h-2.5';

  return (
    <div className="w-12 h-8 bg-muted/30 rounded-sm p-1 mr-2">
      {settings.showTitle && (
        <div className="h-0.5 w-6 bg-muted-foreground/40 rounded-full mb-1" />
      )}
      <div className={`grid ${getGridClass()} ${getGapClass()}`}>
        {Array.from({ length: Math.min(settings.gridCols.md * 2, 4) }).map((_, i) => (
          <div
            key={i}
            className={`bg-muted-foreground/30 rounded-sm ${cardHeight}`}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * A small dropdown component for quick access to layout presets
 * Intended to be used in the application header
 */
export function LayoutPresetsQuickAccess() {
  const [layoutPresets] = useKV<LayoutPreset[]>("layout-presets", []);
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", []);
  const [hasPresets, setHasPresets] = useState(false);
  
  useEffect(() => {
    setHasPresets(layoutPresets.length > 0);
  }, [layoutPresets]);
  
  if (!hasPresets) {
    return null;
  }
  
  const applyPreset = (preset: LayoutPreset, section?: string) => {
    if (section) {
      // Apply to current section only
      setNavItems(current => 
        current.map(item => 
          item.id === section 
            ? { ...item, layoutSettings: preset.settings }
            : item
        )
      );
      toast.success(`Applied "${preset.name}" layout to current dashboard`);
    } else {
      // Apply to all sections
      setNavItems(current => 
        current.map(item => ({ ...item, layoutSettings: preset.settings }))
      );
      toast.success(`Applied "${preset.name}" layout to all dashboards`);
    }
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" title="Layout presets">
          <LayoutIcon weight="duotone" className="h-5 w-5 text-primary" />
          <span className="sr-only">Layout presets</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {layoutPresets.map(preset => (
          <DropdownMenuItem 
            key={preset.id}
            onClick={() => applyPreset(preset)}
            className="flex items-center p-3"
          >
            <MiniLayoutPreview preset={preset} />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{preset.name}</div>
              {preset.description && (
                <div className="text-xs text-muted-foreground truncate">{preset.description}</div>
              )}
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}