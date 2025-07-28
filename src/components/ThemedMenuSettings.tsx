import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useKV } from '@github/spark/hooks';
import { toast } from "sonner";
import { 
  SquaresFour, 
  List, 
  Palette, 
  ArrowsCounterClockwise, 
  Download,
  Upload,
  Eye,
  EyeSlash
} from "@phosphor-icons/react";
import { defaultMenuSections, MenuSection } from "./ThemedMenuSections";
import { defaultNavItems, NavItem } from "./Sidebar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ThemedMenuSettingsProps {
  className?: string;
}

export function ThemedMenuSettings({ className }: ThemedMenuSettingsProps) {
  const [menuLayout, setMenuLayout] = useKV<'traditional' | 'themed'>('menu-layout', 'themed');
  const [menuSections, setMenuSections] = useKV<MenuSection[]>("themed-menu-sections", defaultMenuSections);
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", defaultNavItems);
  const [showEmptyCategories, setShowEmptyCategories] = useKV<boolean>('show-empty-categories', true);
  const [autoGroupNewItems, setAutoGroupNewItems] = useKV<boolean>('auto-group-new-items', true);
  const [compactMenuMode, setCompactMenuMode] = useKV<boolean>('compact-menu-mode', false);
  const [sectionAnimations, setSectionAnimations] = useKV<boolean>('section-animations', true);

  const handleLayoutChange = (layout: 'traditional' | 'themed') => {
    setMenuLayout(layout);
    toast.success(`Switched to ${layout} menu layout`);
  };

  const handleResetToDefaults = () => {
    setMenuSections(defaultMenuSections);
    setNavItems(defaultNavItems);
    setMenuLayout('themed');
    setShowEmptyCategories(true);
    setAutoGroupNewItems(true);
    setCompactMenuMode(false);
    setSectionAnimations(true);
    toast.success('Menu settings reset to defaults');
  };

  const handleExportSettings = () => {
    const settings = {
      menuLayout,
      menuSections,
      navItems,
      showEmptyCategories,
      autoGroupNewItems,
      compactMenuMode,
      sectionAnimations,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ha-menu-settings-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Menu settings exported');
  };

  const handleImportSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const settings = JSON.parse(e.target?.result as string);
        
        if (settings.menuLayout) setMenuLayout(settings.menuLayout);
        if (settings.menuSections) setMenuSections(settings.menuSections);
        if (settings.navItems) setNavItems(settings.navItems);
        if (typeof settings.showEmptyCategories === 'boolean') setShowEmptyCategories(settings.showEmptyCategories);
        if (typeof settings.autoGroupNewItems === 'boolean') setAutoGroupNewItems(settings.autoGroupNewItems);
        if (typeof settings.compactMenuMode === 'boolean') setCompactMenuMode(settings.compactMenuMode);
        if (typeof settings.sectionAnimations === 'boolean') setSectionAnimations(settings.sectionAnimations);
        
        toast.success('Menu settings imported successfully');
      } catch (error) {
        console.error('Error importing settings:', error);
        toast.error('Failed to import settings - invalid file format');
      }
    };
    reader.readAsText(file);
  };

  const getTotalMenuItems = () => {
    if (menuLayout === 'themed') {
      return menuSections.reduce((total, section) => total + section.items.length, 0);
    }
    return navItems.length;
  };

  const getEmptyCategories = () => {
    return menuSections.filter(section => section.items.length === 0);
  };

  return (
    <div className={className}>
      <Tabs defaultValue="layout" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="layout">Layout</TabsTrigger>
          <TabsTrigger value="behavior">Behavior</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="export">Import/Export</TabsTrigger>
        </TabsList>

        <TabsContent value="layout" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SquaresFour className="h-5 w-5" />
                Menu Layout Style
              </CardTitle>
              <CardDescription>
                Choose how your navigation menu is organized and displayed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card 
                  className={`cursor-pointer transition-all ${menuLayout === 'themed' ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
                  onClick={() => handleLayoutChange('themed')}
                >
                  <CardContent className="p-4 text-center">
                    <SquaresFour className="h-8 w-8 mx-auto mb-2" />
                    <h3 className="font-semibold">Themed Sections</h3>
                    <p className="text-sm text-muted-foreground">Organized by function and category</p>
                    {menuLayout === 'themed' && <Badge className="mt-2">Active</Badge>}
                  </CardContent>
                </Card>
                
                <Card 
                  className={`cursor-pointer transition-all ${menuLayout === 'traditional' ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
                  onClick={() => handleLayoutChange('traditional')}
                >
                  <CardContent className="p-4 text-center">
                    <List className="h-8 w-8 mx-auto mb-2" />
                    <h3 className="font-semibold">Traditional List</h3>
                    <p className="text-sm text-muted-foreground">Simple flat menu structure</p>
                    {menuLayout === 'traditional' && <Badge className="mt-2">Active</Badge>}
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="compact-mode" className="text-sm">
                    Compact Menu Mode
                  </Label>
                  <Switch
                    id="compact-mode"
                    checked={compactMenuMode}
                    onCheckedChange={setCompactMenuMode}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label htmlFor="section-animations" className="text-sm">
                    Section Animations
                  </Label>
                  <Switch
                    id="section-animations"
                    checked={sectionAnimations}
                    onCheckedChange={setSectionAnimations}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="behavior" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Menu Behavior Settings</CardTitle>
              <CardDescription>
                Configure how the menu behaves and organizes content
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-empty" className="text-sm font-medium">
                    Show Empty Categories
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Display sections even when they have no menu items
                  </p>
                </div>
                <Switch
                  id="show-empty"
                  checked={showEmptyCategories}
                  onCheckedChange={setShowEmptyCategories}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="auto-group" className="text-sm font-medium">
                    Auto-group New Items
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Automatically organize new menu items into appropriate sections
                  </p>
                </div>
                <Switch
                  id="auto-group"
                  checked={autoGroupNewItems}
                  onCheckedChange={setAutoGroupNewItems}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Menu Categories Overview</CardTitle>
              <CardDescription>
                Current status of your themed menu sections and items
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{menuSections.length}</div>
                  <div className="text-sm text-muted-foreground">Total Sections</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-secondary-foreground">{getTotalMenuItems()}</div>
                  <div className="text-sm text-muted-foreground">Menu Items</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-foreground">{getEmptyCategories().length}</div>
                  <div className="text-sm text-muted-foreground">Empty Sections</div>
                </div>
              </div>

              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {menuSections.map((section) => (
                    <div
                      key={section.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-md bg-${section.color}/10`}>
                          <SquaresFour className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">{section.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {section.items.length} items
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {section.items.length === 0 ? 'Empty' : `${section.items.length} items`}
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          {section.items.length === 0 ? (
                            <EyeSlash className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Import & Export Settings
              </CardTitle>
              <CardDescription>
                Backup your menu configuration or share it across devices
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Button onClick={handleExportSettings} className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Export Settings
                </Button>
                
                <div>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportSettings}
                    className="hidden"
                    id="import-settings"
                  />
                  <Label htmlFor="import-settings">
                    <Button variant="outline" className="flex items-center gap-2 w-full cursor-pointer">
                      <Upload className="h-4 w-4" />
                      Import Settings
                    </Button>
                  </Label>
                </div>
              </div>

              <div className="border-t pt-4">
                <Button 
                  variant="destructive" 
                  onClick={handleResetToDefaults}
                  className="flex items-center gap-2"
                >
                  <ArrowsCounterClockwise className="h-4 w-4" />
                  Reset to Defaults
                </Button>
                <p className="text-xs text-muted-foreground mt-2">
                  This will restore all menu settings to their original state
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}