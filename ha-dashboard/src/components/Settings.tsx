import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useKV } from "@github/spark/hooks";
import { Toggle } from "@/components/ui/toggle";
import { toast } from "sonner";
import { 
  MoonStars, Sun, PaintBrush, Check, Plus, Star, 
  TrashSimple, PencilSimple, BookmarkSimple, LayoutIcon, SquaresFour,
  PlugsConnected
} from "@phosphor-icons/react";
import { Separator } from "@/components/ui/separator";
import { useHAConfig, useHAConnection } from "@/lib/ha-service";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem,
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { ThemeSettings, ThemePreset } from "@/lib/types";
import { LayoutPresets } from "./LayoutPresets";
import { ThemedMenuSettings } from "./ThemedMenuSettings";
import { ConnectionSetup } from "./ConnectionSetup";
import { defaultNavItems, NavItem } from "./Sidebar";

// Menu Reset Section Component
function MenuResetSection() {
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", defaultNavItems);
  const [menuLayout, setMenuLayout] = useKV<'traditional' | 'themed'>('menu-layout', 'traditional');
  
  const resetToDefaultMenu = () => {
    setNavItems(defaultNavItems);
    toast.success(`Menu reset to default (${defaultNavItems.length} items restored)`);
  };
  
  const switchToTraditional = () => {
    setMenuLayout('traditional');
    toast.success('Switched to traditional menu layout');
  };
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium">Current Menu Items</h4>
          <p className="text-sm text-muted-foreground">
            {navItems.length} menu items configured • Layout: {menuLayout}
          </p>
        </div>
        <div className="flex gap-2">
          {menuLayout === 'themed' && (
            <Button
              onClick={switchToTraditional}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <SquaresFour className="h-4 w-4" />
              Show Classic Menu
            </Button>
          )}
          <Button
            onClick={resetToDefaultMenu}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <TrashSimple className="h-4 w-4" />
            Reset to Default
          </Button>
        </div>
      </div>
      
      <div className="text-xs text-muted-foreground space-y-1">
        <p>Current items: {navItems.map(item => item.title).join(', ')}</p>
        {navItems.length !== defaultNavItems.length && (
          <p className="text-amber-600">
            ⚠️ Your menu has been customized. Reset will restore all {defaultNavItems.length} default items.
          </p>
        )}
        {menuLayout === 'themed' && (
          <p className="text-blue-600">
            ℹ️ You're using themed layout. Switch to traditional to see all classic menu items.
          </p>
        )}
      </div>
    </div>
  );
}

// Theme options based on ha-component-kit ThemeProvider
const themeOptions = [
  { label: "Auto (follow system)", value: "auto" },
  { label: "Home Assistant", value: "ha" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" }
];

export function Settings() {
  // Store theme preferences in persistent storage
  const [themeSettings, setThemeSettings] = useKV<ThemeSettings>("theme-settings", {
    theme: "auto",
    followHA: true,
    haThemeName: ""
  });
  
  // Store theme presets
  const [themePresets, setThemePresets] = useKV<ThemePreset[]>("theme-presets", []);
  
  // Get HA config for available themes and connection status
  const { config, loading } = useHAConfig();
  const { connectionState, hasCredentials } = useHAConnection();
  const [haThemes, setHaThemes] = useState<string[]>([]);
  
  // Local state to track changes before saving
  const [selectedTheme, setSelectedTheme] = useState(themeSettings.theme);
  const [followHA, setFollowHA] = useState(themeSettings.followHA);
  const [selectedHATheme, setSelectedHATheme] = useState(themeSettings.haThemeName);
  
  // Dialog states
  const [showSavePresetDialog, setShowSavePresetDialog] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState("");
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  
  // Extract available HA themes
  useEffect(() => {
    if (config && config.themes && config.themes.themes) {
      const themeNames = Object.keys(config.themes.themes);
      setHaThemes(themeNames);
    }
  }, [config]);
  
  // Update local state when persisted settings change
  useEffect(() => {
    setSelectedTheme(themeSettings.theme);
    setFollowHA(themeSettings.followHA);
    setSelectedHATheme(themeSettings.haThemeName);
  }, [themeSettings]);
  
  // Save theme settings
  const saveThemeSettings = () => {
    setThemeSettings({
      theme: selectedTheme,
      followHA: followHA,
      haThemeName: selectedHATheme
    });
    toast.success("Theme settings saved");
  };
  
  // Apply theme immediately
  const applyTheme = (theme: string) => {
    setSelectedTheme(theme);
    setThemeSettings(current => ({
      ...current,
      theme: theme
    }));
    toast.success(`Applied ${theme} theme`);
  };
  
  const toggleFollowHA = (value: boolean) => {
    setFollowHA(value);
    setThemeSettings(current => ({
      ...current,
      followHA: value
    }));
    toast.success(value ? "Now following Home Assistant themes" : "No longer following Home Assistant themes");
  };
  
  const selectHATheme = (themeName: string) => {
    setSelectedHATheme(themeName);
    setThemeSettings(current => ({
      ...current,
      haThemeName: themeName
    }));
    toast.success(`Selected "${themeName}" theme from Home Assistant`);
  };

  // Theme preset functions
  const saveAsPreset = () => {
    const currentSettings: ThemeSettings = {
      theme: selectedTheme,
      followHA: followHA,
      haThemeName: selectedHATheme
    };

    if (editingPresetId) {
      // Update existing preset
      setThemePresets(currentPresets => 
        currentPresets.map(preset => 
          preset.id === editingPresetId 
            ? { ...preset, name: presetNameInput, settings: currentSettings }
            : preset
        )
      );
      toast.success(`Updated preset: ${presetNameInput}`);
    } else {
      // Create new preset
      const newPreset: ThemePreset = {
        id: Date.now().toString(),
        name: presetNameInput,
        settings: currentSettings
      };
      
      setThemePresets(currentPresets => [...currentPresets, newPreset]);
      toast.success(`Saved new preset: ${presetNameInput}`);
    }
    
    setShowSavePresetDialog(false);
    setPresetNameInput("");
    setEditingPresetId(null);
  };
  
  const openSavePresetDialog = (preset?: ThemePreset) => {
    if (preset) {
      setPresetNameInput(preset.name);
      setEditingPresetId(preset.id);
    } else {
      setPresetNameInput(`Preset ${themePresets.length + 1}`);
      setEditingPresetId(null);
    }
    setShowSavePresetDialog(true);
  };
  
  const applyPreset = (preset: ThemePreset) => {
    setSelectedTheme(preset.settings.theme);
    setFollowHA(preset.settings.followHA);
    setSelectedHATheme(preset.settings.haThemeName);
    setThemeSettings(preset.settings);
    toast.success(`Applied preset: ${preset.name}`);
  };
  
  const deletePreset = (presetId: string) => {
    setThemePresets(currentPresets => 
      currentPresets.filter(preset => preset.id !== presetId)
    );
    toast.success("Preset deleted");
  };
  
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-heading font-bold">Settings</h1>
      
      {/* Home Assistant Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlugsConnected className="h-5 w-5" />
            Home Assistant Connection
          </CardTitle>
          <CardDescription>
            Connect to your Home Assistant instance to access all dashboard features
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!connectionState.connected ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You need to connect to Home Assistant to access devices, entities, and automation features.
              </p>
              <ConnectionSetup />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-green-600">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span className="text-sm font-medium">Connected to Home Assistant</span>
                {config && <span className="text-xs opacity-80">v{config.version}</span>}
              </div>
              <p className="text-sm text-muted-foreground">
                Your dashboard is connected and ready to use. You can update your connection settings below if needed.
              </p>
              <ConnectionSetup />
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
          <CardDescription>
            Customize the appearance of your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="theme-select">Theme Mode</Label>
              <Select
                value={selectedTheme}
                onValueChange={setSelectedTheme}
              >
                <SelectTrigger id="theme-select" className="w-full sm:w-[240px]">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  {themeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Choose how the dashboard appears
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex flex-col space-y-1">
                <Label htmlFor="follow-ha-toggle">Follow Home Assistant theme</Label>
                <p className="text-sm text-muted-foreground">
                  Use themes from your Home Assistant instance when available
                </p>
              </div>
              <Toggle 
                id="follow-ha-toggle" 
                pressed={followHA} 
                onPressedChange={toggleFollowHA}
                aria-label="Toggle follow Home Assistant theme"
              />
            </div>
            
            {followHA && !loading && haThemes.length > 0 && (
              <div className="space-y-2 pt-2">
                <Label htmlFor="ha-theme-select">Home Assistant Theme</Label>
                <Select
                  value={selectedHATheme}
                  onValueChange={selectHATheme}
                >
                  <SelectTrigger id="ha-theme-select" className="w-full sm:w-[240px]">
                    <SelectValue placeholder="Select HA theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Default</SelectItem>
                    {haThemes.map((theme) => (
                      <SelectItem key={theme} value={theme}>
                        {theme}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  Choose a specific theme from Home Assistant
                </p>
              </div>
            )}
            
            {followHA && !loading && haThemes.length === 0 && (
              <div className="text-sm text-muted-foreground py-2">
                No custom themes found in your Home Assistant instance
              </div>
            )}
            
            <Separator className="my-4" />
            
            <Label>Quick Theme Switch</Label>
            <div className="flex justify-center gap-4 py-4">
              <Button 
                variant={selectedTheme === "light" ? "default" : "outline"}
                size="icon" 
                className="h-12 w-12 rounded-full"
                onClick={() => applyTheme("light")}
              >
                <Sun weight="fill" className="h-6 w-6" />
                <span className="sr-only">Light mode</span>
              </Button>
              <Button 
                variant={selectedTheme === "dark" ? "default" : "outline"}
                size="icon" 
                className="h-12 w-12 rounded-full"
                onClick={() => applyTheme("dark")}
              >
                <MoonStars weight="fill" className="h-6 w-6" />
                <span className="sr-only">Dark mode</span>
              </Button>
              <Button 
                variant={selectedTheme === "ha" ? "default" : "outline"}
                size="icon" 
                className="h-12 w-12 rounded-full"
                onClick={() => applyTheme("ha")}
              >
                <PaintBrush weight="fill" className="h-6 w-6" />
                <span className="sr-only">Home Assistant theme</span>
              </Button>
              <Button 
                variant={selectedTheme === "auto" ? "default" : "outline"}
                size="icon" 
                className="h-12 w-12 rounded-full"
                onClick={() => applyTheme("auto")}
              >
                <Check weight="fill" className="h-6 w-6" />
                <span className="sr-only">Auto theme</span>
              </Button>
            </div>
          </div>
          
          <div className="flex justify-end">
            <Button onClick={saveThemeSettings}>
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star weight="fill" className="h-5 w-5 text-amber-400" />
            Theme Presets
          </CardTitle>
          <CardDescription>
            Save and quickly switch between your favorite themes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {themePresets.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookmarkSimple className="mx-auto h-10 w-10 opacity-40" />
                <p className="mt-2">No saved presets yet</p>
                <p className="text-sm">Save your current theme as a preset to quickly switch between styles</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {themePresets.map(preset => (
                  <div 
                    key={preset.id}
                    className="flex flex-col p-4 border rounded-md hover:border-accent/50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium truncate">{preset.name}</span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <PencilSimple className="h-4 w-4" />
                            <span className="sr-only">Edit preset</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openSavePresetDialog(preset)}>
                            <PencilSimple className="h-4 w-4 mr-2" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => deletePreset(preset.id)}
                            className="text-destructive"
                          >
                            <TrashSimple className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    
                    <div className="text-xs text-muted-foreground mt-1 space-y-1">
                      <p>Theme: {preset.settings.theme}</p>
                      {preset.settings.theme === 'ha' && (
                        <p>Home Assistant Theme: {preset.settings.haThemeName || 'Default'}</p>
                      )}
                      <p>Follow HA: {preset.settings.followHA ? 'Yes' : 'No'}</p>
                    </div>
                    
                    <div className="mt-auto pt-3">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => applyPreset(preset)}
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <Button 
              onClick={() => openSavePresetDialog()}
              className="w-full"
              variant="outline"
            >
              <Plus className="h-4 w-4 mr-2" />
              Save Current Theme as Preset
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Layout Presets */}
      <LayoutPresets />

      {/* Themed Menu Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SquaresFour className="h-5 w-5" />
            Themed Menu Settings
          </CardTitle>
          <CardDescription>
            Configure your navigation menu layout and organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ThemedMenuSettings />
        </CardContent>
      </Card>

      {/* Menu Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SquaresFour className="h-5 w-5" />
            Menu Management
          </CardTitle>
          <CardDescription>
            Manage your navigation menu items and reset to defaults
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <MenuResetSection />
        </CardContent>
      </Card>

      {/* Save Preset Dialog */}
      <Dialog open={showSavePresetDialog} onOpenChange={setShowSavePresetDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingPresetId ? "Edit Theme Preset" : "Save Theme Preset"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="preset-name">Preset Name</Label>
              <Input
                id="preset-name"
                value={presetNameInput}
                onChange={(e) => setPresetNameInput(e.target.value)}
                placeholder="My Favorite Theme"
              />
            </div>
            
            <div className="text-sm space-y-2">
              <p className="font-medium">Current Theme Settings</p>
              <div className="text-muted-foreground space-y-1">
                <p>Theme: {selectedTheme}</p>
                {selectedTheme === 'ha' && (
                  <p>Home Assistant Theme: {selectedHATheme || 'Default'}</p>
                )}
                <p>Follow Home Assistant: {followHA ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSavePresetDialog(false)}>Cancel</Button>
            <Button onClick={saveAsPreset} disabled={!presetNameInput.trim()}>
              {editingPresetId ? 'Update' : 'Save'} Preset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}