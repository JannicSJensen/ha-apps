import { useState, useEffect } from "react";
import { useKV } from "@github/spark/hooks";
import { ThemePreset, ThemeSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Star, BookmarkSimple } from "@phosphor-icons/react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

/**
 * A small dropdown component for quick access to theme presets
 * Intended to be used in the application header or sidebar
 */
export function ThemePresetsQuickAccess() {
  const [themePresets] = useKV<ThemePreset[]>("theme-presets", []);
  const [_, setThemeSettings] = useKV<ThemeSettings>("theme-settings", {
    theme: "auto",
    followHA: true,
    haThemeName: ""
  });
  
  const [hasPresets, setHasPresets] = useState(false);
  
  useEffect(() => {
    setHasPresets(themePresets.length > 0);
  }, [themePresets]);
  
  if (!hasPresets) {
    return null;
  }
  
  const applyPreset = (preset: ThemePreset) => {
    setThemeSettings(preset.settings);
    toast.success(`Applied preset: ${preset.name}`);
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" title="Theme presets">
          <Star weight="fill" className="h-5 w-5 text-amber-400" />
          <span className="sr-only">Theme presets</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themePresets.length === 0 ? (
          <div className="px-2 py-4 text-center text-sm text-muted-foreground">
            <BookmarkSimple className="mx-auto h-8 w-8 opacity-40" />
            <p className="mt-1">No saved presets</p>
          </div>
        ) : (
          themePresets.map(preset => (
            <DropdownMenuItem 
              key={preset.id}
              onClick={() => applyPreset(preset)}
            >
              <div className="flex items-center">
                <Star className="mr-2 h-4 w-4" />
                <span>{preset.name}</span>
              </div>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}