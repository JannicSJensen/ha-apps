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
      <DropdownMenuContent align="end">
        {layoutPresets.map(preset => (
          <DropdownMenuItem 
            key={preset.id}
            onClick={() => applyPreset(preset)}
          >
            <div className="flex items-center">
              <LayoutIcon className="mr-2 h-4 w-4" />
              <span>{preset.name}</span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}