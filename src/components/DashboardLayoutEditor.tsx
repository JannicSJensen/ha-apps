import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Settings, Grid, Layout, Eye } from "@phosphor-icons/react";
import { toast } from "sonner";
import { DashboardLayoutSettings, defaultLayoutSettings } from "../lib/types";

interface DashboardLayoutEditorProps {
  sectionId: string;
  currentLayout: DashboardLayoutSettings;
  onLayoutUpdate: (layout: DashboardLayoutSettings) => void;
  children: React.ReactNode;
}

export function DashboardLayoutEditor({ 
  sectionId, 
  currentLayout, 
  onLayoutUpdate, 
  children 
}: DashboardLayoutEditorProps) {
  const [open, setOpen] = useState(false);
  const [localLayout, setLocalLayout] = useState<DashboardLayoutSettings>(
    { ...defaultLayoutSettings, ...currentLayout }
  );

  const handleSave = () => {
    onLayoutUpdate(localLayout);
    toast.success("Layout settings updated");
    setOpen(false);
  };

  const handleReset = () => {
    setLocalLayout(defaultLayoutSettings);
    toast.success("Layout reset to defaults");
  };

  const updateLayout = (updates: Partial<DashboardLayoutSettings>) => {
    setLocalLayout(prev => ({ ...prev, ...updates }));
  };

  const presetLayouts = [
    {
      name: "Compact Grid",
      description: "Dense layout with small cards",
      settings: {
        ...defaultLayoutSettings,
        gridCols: { sm: 1, md: 3, lg: 4, xl: 6 },
        gapSize: 'small' as const,
        cardSize: 'compact' as const,
        showTitle: false
      }
    },
    {
      name: "Comfortable",
      description: "Balanced spacing and readability", 
      settings: defaultLayoutSettings
    },
    {
      name: "Spacious",
      description: "Large cards with generous spacing",
      settings: {
        ...defaultLayoutSettings,
        gridCols: { sm: 1, md: 2, lg: 2, xl: 3 },
        gapSize: 'large' as const,
        cardSize: 'large' as const
      }
    }
  ];

  const getGridPreview = (cols: { sm: number; md: number; lg: number; xl: number }) => (
    <div className="flex gap-1">
      <div className="text-xs text-muted-foreground">
        {cols.sm}|{cols.md}|{cols.lg}|{cols.xl}
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Layout className="w-5 h-5" />
            Dashboard Layout Settings
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Quick Presets */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Quick Presets</Label>
            <div className="grid grid-cols-1 gap-2">
              {presetLayouts.map((preset) => (
                <Card
                  key={preset.name}
                  className="cursor-pointer hover:bg-secondary/50 transition-colors"
                  onClick={() => setLocalLayout(preset.settings)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{preset.name}</div>
                        <div className="text-xs text-muted-foreground">{preset.description}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getGridPreview(preset.settings.gridCols)}
                        <Badge variant="outline" className="text-xs">
                          {preset.settings.cardSize}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Grid Columns */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Grid Columns</Label>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(localLayout.gridCols).map(([breakpoint, cols]) => (
                <div key={breakpoint} className="space-y-2">
                  <Label className="text-sm capitalize">
                    {breakpoint} ({breakpoint === 'sm' ? '640px+' : 
                       breakpoint === 'md' ? '768px+' : 
                       breakpoint === 'lg' ? '1024px+' : '1280px+'})
                  </Label>
                  <div className="flex items-center gap-2">
                    <Slider
                      value={[cols]}
                      onValueChange={([value]) => updateLayout({
                        gridCols: { ...localLayout.gridCols, [breakpoint]: value }
                      })}
                      min={1}
                      max={8}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm font-mono w-6">{cols}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Card Size</Label>
              <Select
                value={localLayout.cardSize}
                onValueChange={(value: 'compact' | 'normal' | 'large') => 
                  updateLayout({ cardSize: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compact">Compact</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Gap Size</Label>
              <Select
                value={localLayout.gapSize}
                onValueChange={(value: 'small' | 'medium' | 'large') => 
                  updateLayout({ gapSize: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Additional Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Show Card Titles</Label>
                <div className="text-sm text-muted-foreground">
                  Display titles on all cards by default
                </div>
              </div>
              <Switch
                checked={localLayout.showTitle}
                onCheckedChange={(checked) => updateLayout({ showTitle: checked })}
              />
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-3">
            <Label className="text-base font-semibold flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Layout Preview
            </Label>
            <div className="border rounded-lg p-4 bg-muted/20">
              <div className={`
                grid ${localLayout.gapSize === 'small' ? 'gap-2' : localLayout.gapSize === 'large' ? 'gap-6' : 'gap-4'}
                ${localLayout.gridCols.sm === 1 ? 'grid-cols-1' : localLayout.gridCols.sm === 2 ? 'grid-cols-2' : 'grid-cols-1'}
                ${localLayout.gridCols.md === 1 ? 'md:grid-cols-1' : 
                  localLayout.gridCols.md === 2 ? 'md:grid-cols-2' : 
                  localLayout.gridCols.md === 3 ? 'md:grid-cols-3' : 
                  localLayout.gridCols.md === 4 ? 'md:grid-cols-4' : 'md:grid-cols-2'}
                ${localLayout.gridCols.lg === 1 ? 'lg:grid-cols-1' : 
                  localLayout.gridCols.lg === 2 ? 'lg:grid-cols-2' : 
                  localLayout.gridCols.lg === 3 ? 'lg:grid-cols-3' : 
                  localLayout.gridCols.lg === 4 ? 'lg:grid-cols-4' : 
                  localLayout.gridCols.lg === 5 ? 'lg:grid-cols-5' : 
                  localLayout.gridCols.lg === 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-3'}
                ${localLayout.gridCols.xl === 1 ? 'xl:grid-cols-1' : 
                  localLayout.gridCols.xl === 2 ? 'xl:grid-cols-2' : 
                  localLayout.gridCols.xl === 3 ? 'xl:grid-cols-3' : 
                  localLayout.gridCols.xl === 4 ? 'xl:grid-cols-4' : 
                  localLayout.gridCols.xl === 5 ? 'xl:grid-cols-5' : 
                  localLayout.gridCols.xl === 6 ? 'xl:grid-cols-6' : 
                  localLayout.gridCols.xl === 7 ? 'xl:grid-cols-7' : 
                  localLayout.gridCols.xl === 8 ? 'xl:grid-cols-8' : 'xl:grid-cols-4'}
              `}>
                {[1, 2, 3, 4, 5, 6].slice(0, Math.max(...Object.values(localLayout.gridCols))).map((i) => (
                  <Card 
                    key={i} 
                    className={`${localLayout.cardSize === 'compact' ? 'h-16' : 
                                 localLayout.cardSize === 'large' ? 'h-24' : 'h-20'}`}
                  >
                    <CardContent className="p-2 flex items-center justify-center">
                      <div className="text-center">
                        {localLayout.showTitle && (
                          <div className="text-xs font-medium mb-1">Card {i}</div>
                        )}
                        <div className="text-xs text-muted-foreground">
                          {localLayout.cardSize}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={handleReset}>
              Reset to Default
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                Apply Layout
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}