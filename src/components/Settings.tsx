import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useKV } from "@github/spark/hooks";
import { Toggle } from "@/components/ui/toggle";
import { toast } from "sonner";
import { MoonStars, Sun, PaintBrush, Check } from "@phosphor-icons/react";
import { Separator } from "@/components/ui/separator";
import { useHAConfig } from "@/lib/ha-service";

// Theme options based on ha-component-kit ThemeProvider
const themeOptions = [
  { label: "Auto (follow system)", value: "auto" },
  { label: "Home Assistant", value: "ha" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" }
];

export function Settings() {
  // Store theme preferences in persistent storage
  const [themeSettings, setThemeSettings] = useKV("theme-settings", {
    theme: "auto",
    followHA: true,
    haThemeName: ""
  });
  
  // Get HA config for available themes
  const { config, loading } = useHAConfig();
  const [haThemes, setHaThemes] = useState<string[]>([]);
  
  // Local state to track changes before saving
  const [selectedTheme, setSelectedTheme] = useState(themeSettings.theme);
  const [followHA, setFollowHA] = useState(themeSettings.followHA);
  const [selectedHATheme, setSelectedHATheme] = useState(themeSettings.haThemeName);
  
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
  
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-heading font-bold">Settings</h1>
      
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
    </div>
  );
}