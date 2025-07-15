import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useKV } from "@github/spark/hooks";
import { toast } from "sonner";
import { 
  LayoutIcon, Plus, PencilSimple, 
  TrashSimple, BookmarkSimple, Check 
} from "@phosphor-icons/react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem,
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { LayoutPreset, DashboardLayoutSettings, defaultLayoutSettings } from "@/lib/types";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NavItem } from "./Sidebar";

export function LayoutPresets() {
  // Store layout presets
  const [layoutPresets, setLayoutPresets] = useKV<LayoutPreset[]>("layout-presets", []);
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", []);
  
  // Dialog states
  const [showSavePresetDialog, setShowSavePresetDialog] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState("");
  const [presetDescriptionInput, setPresetDescriptionInput] = useState("");
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  
  // Current layout settings being edited
  const [currentLayoutSettings, setCurrentLayoutSettings] = useState<DashboardLayoutSettings>(defaultLayoutSettings);

  const openSavePresetDialog = (preset?: LayoutPreset) => {
    if (preset) {
      setPresetNameInput(preset.name);
      setPresetDescriptionInput(preset.description || "");
      setCurrentLayoutSettings(preset.settings);
      setEditingPresetId(preset.id);
    } else {
      setPresetNameInput(`Layout Preset ${layoutPresets.length + 1}`);
      setPresetDescriptionInput("");
      setCurrentLayoutSettings(defaultLayoutSettings);
      setEditingPresetId(null);
    }
    setShowSavePresetDialog(true);
  };
  
  const saveAsPreset = () => {
    if (editingPresetId) {
      // Update existing preset
      setLayoutPresets(currentPresets => 
        currentPresets.map(preset => 
          preset.id === editingPresetId 
            ? { 
                ...preset, 
                name: presetNameInput, 
                description: presetDescriptionInput || undefined,
                settings: currentLayoutSettings 
              }
            : preset
        )
      );
      toast.success(`Updated layout preset: ${presetNameInput}`);
    } else {
      // Create new preset
      const newPreset: LayoutPreset = {
        id: Date.now().toString(),
        name: presetNameInput,
        description: presetDescriptionInput || undefined,
        settings: currentLayoutSettings
      };
      
      setLayoutPresets(currentPresets => [...currentPresets, newPreset]);
      toast.success(`Saved new layout preset: ${presetNameInput}`);
    }
    
    setShowSavePresetDialog(false);
    resetPresetForm();
  };
  
  const resetPresetForm = () => {
    setPresetNameInput("");
    setPresetDescriptionInput("");
    setCurrentLayoutSettings(defaultLayoutSettings);
    setEditingPresetId(null);
  };
  
  const deletePreset = (presetId: string) => {
    setLayoutPresets(currentPresets => 
      currentPresets.filter(preset => preset.id !== presetId)
    );
    toast.success("Layout preset deleted");
  };
  
  const applyPresetToAll = (preset: LayoutPreset) => {
    // Apply the layout preset to all menu items
    setNavItems(current => 
      current.map(item => ({ ...item, layoutSettings: preset.settings }))
    );
    toast.success(`Applied "${preset.name}" layout to all dashboards`);
  };

  // Helper function to render the card size description
  const getCardSizeDescription = (size: string) => {
    switch (size) {
      case 'compact': return 'Smaller cards with less padding';
      case 'large': return 'Larger cards with more padding';
      default: return 'Standard card size';
    }
  };

  // Helper function to render the gap size description
  const getGapSizeDescription = (size: string) => {
    switch (size) {
      case 'small': return 'Less space between cards';
      case 'large': return 'More space between cards';
      default: return 'Standard spacing between cards';
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LayoutIcon weight="fill" className="h-5 w-5 text-primary" />
          Layout Presets
        </CardTitle>
        <CardDescription>
          Save and apply your favorite dashboard layout configurations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {layoutPresets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BookmarkSimple className="mx-auto h-10 w-10 opacity-40" />
              <p className="mt-2">No saved layout presets yet</p>
              <p className="text-sm">Save your favorite layouts to quickly apply them across dashboards</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {layoutPresets.map(preset => (
                <div 
                  key={preset.id}
                  className="flex flex-col p-4 border rounded-md hover:border-primary/50 transition-colors"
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
                          Edit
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
                  
                  {preset.description && (
                    <p className="text-sm text-muted-foreground mb-2">{preset.description}</p>
                  )}
                  
                  <div className="text-xs text-muted-foreground mt-1 space-y-1">
                    <p>Card Size: {preset.settings.cardSize}</p>
                    <p>Gap Size: {preset.settings.gapSize}</p>
                    <p>Columns: {preset.settings.gridCols.sm}/{preset.settings.gridCols.md}/{preset.settings.gridCols.lg}/{preset.settings.gridCols.xl}</p>
                    <p>Show Titles: {preset.settings.showTitle ? 'Yes' : 'No'}</p>
                  </div>
                  
                  <div className="mt-auto pt-3 space-y-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => applyPresetToAll(preset)}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Apply to All Dashboards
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
            Create New Layout Preset
          </Button>
        </div>
      </CardContent>

      {/* Save Preset Dialog */}
      <Dialog open={showSavePresetDialog} onOpenChange={setShowSavePresetDialog}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              {editingPresetId ? "Edit Layout Preset" : "Save Layout Preset"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="preset-name">Preset Name</Label>
              <Input
                id="preset-name"
                value={presetNameInput}
                onChange={(e) => setPresetNameInput(e.target.value)}
                placeholder="My Favorite Layout"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="preset-description">Description (Optional)</Label>
              <Textarea
                id="preset-description"
                value={presetDescriptionInput}
                onChange={(e) => setPresetDescriptionInput(e.target.value)}
                placeholder="Describe what this layout is good for..."
                rows={2}
              />
            </div>
            
            <div className="space-y-4">
              <Label>Layout Settings</Label>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="card-size">Card Size</Label>
                  <Select
                    value={currentLayoutSettings.cardSize}
                    onValueChange={(value: 'compact' | 'normal' | 'large') => 
                      setCurrentLayoutSettings(current => ({ ...current, cardSize: value }))
                    }
                  >
                    <SelectTrigger id="card-size">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compact">Compact</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {getCardSizeDescription(currentLayoutSettings.cardSize)}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="gap-size">Gap Size</Label>
                  <Select
                    value={currentLayoutSettings.gapSize}
                    onValueChange={(value: 'small' | 'medium' | 'large') => 
                      setCurrentLayoutSettings(current => ({ ...current, gapSize: value }))
                    }
                  >
                    <SelectTrigger id="gap-size">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {getGapSizeDescription(currentLayoutSettings.gapSize)}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Columns per Screen Size</Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Small (Mobile)</Label>
                    <Select
                      value={String(currentLayoutSettings.gridCols.sm)}
                      onValueChange={(value) => 
                        setCurrentLayoutSettings(current => ({ 
                          ...current, 
                          gridCols: {
                            ...current.gridCols,
                            sm: Number(value)
                          }
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2].map(num => (
                          <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-1">
                    <Label className="text-xs">Medium (Tablet)</Label>
                    <Select
                      value={String(currentLayoutSettings.gridCols.md)}
                      onValueChange={(value) => 
                        setCurrentLayoutSettings(current => ({ 
                          ...current, 
                          gridCols: {
                            ...current.gridCols,
                            md: Number(value)
                          }
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3].map(num => (
                          <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-1">
                    <Label className="text-xs">Large (Desktop)</Label>
                    <Select
                      value={String(currentLayoutSettings.gridCols.lg)}
                      onValueChange={(value) => 
                        setCurrentLayoutSettings(current => ({ 
                          ...current, 
                          gridCols: {
                            ...current.gridCols,
                            lg: Number(value)
                          }
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[2, 3, 4].map(num => (
                          <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-1">
                    <Label className="text-xs">Extra Large (Wide)</Label>
                    <Select
                      value={String(currentLayoutSettings.gridCols.xl)}
                      onValueChange={(value) => 
                        setCurrentLayoutSettings(current => ({ 
                          ...current, 
                          gridCols: {
                            ...current.gridCols,
                            xl: Number(value)
                          }
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[2, 3, 4, 5, 6].map(num => (
                          <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="show-title"
                  className="w-4 h-4"
                  checked={currentLayoutSettings.showTitle}
                  onChange={(e) => 
                    setCurrentLayoutSettings(current => ({ 
                      ...current, 
                      showTitle: e.target.checked 
                    }))
                  }
                />
                <Label htmlFor="show-title">Show Dashboard Title</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowSavePresetDialog(false);
              resetPresetForm();
            }}>
              Cancel
            </Button>
            <Button 
              onClick={saveAsPreset} 
              disabled={!presetNameInput.trim()}
            >
              {editingPresetId ? 'Update' : 'Save'} Preset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}