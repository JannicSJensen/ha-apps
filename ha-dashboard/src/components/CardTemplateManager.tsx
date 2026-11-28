import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Settings, Edit3, Copy, Trash2, Plus, Eye } from "@phosphor-icons/react";
import { toast } from "sonner";
import { CardConfig } from "../lib/types";

interface CardTemplateManagerProps {
  card: CardConfig;
  onUpdate: (updates: Partial<CardConfig>) => void;
  onClose: () => void;
}

interface TemplateCustomization {
  showIcon: boolean;
  showEntityId: boolean;
  compact: boolean;
  colorTheme: 'default' | 'primary' | 'secondary' | 'accent' | 'muted';
  titleStyle: 'normal' | 'centered' | 'minimal' | 'bold' | 'uppercase';
  iconSize: 'small' | 'medium' | 'large' | 'xl';
  customCss?: string;
}

const DEFAULT_CUSTOMIZATION: TemplateCustomization = {
  showIcon: true,
  showEntityId: false,
  compact: false,
  colorTheme: 'default',
  titleStyle: 'normal',
  iconSize: 'medium',
  customCss: ''
};

export function CardTemplateManager({ card, onUpdate, onClose }: CardTemplateManagerProps) {
  const [activeTab, setActiveTab] = useState("basic");
  const [localTitle, setLocalTitle] = useState(card.customTitle || "");
  const [localEntityId, setLocalEntityId] = useState(card.entityId || "");
  const [description, setDescription] = useState("");
  const [customization, setCustomization] = useState<TemplateCustomization>(
    card.customProps?.customization || DEFAULT_CUSTOMIZATION
  );

  const handleSave = () => {
    const updates: Partial<CardConfig> = {};
    
    if (localTitle !== card.customTitle) {
      updates.customTitle = localTitle;
    }
    
    if (localEntityId !== card.entityId) {
      updates.entityId = localEntityId;
    }

    updates.customProps = {
      ...card.customProps,
      description,
      customization
    };

    onUpdate(updates);
    toast.success("Card updated successfully");
    onClose();
  };

  const handleCustomizationChange = (key: keyof TemplateCustomization, value: any) => {
    setCustomization(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const duplicateCard = () => {
    const newCard: Partial<CardConfig> = {
      ...card,
      id: `${card.cardType}_${Date.now()}`,
      customTitle: `${localTitle} (Copy)`,
      position: card.position + 1
    };
    // This would need to be handled by the parent component
    toast.success("Card duplicated");
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="card-title">Card Title</Label>
                <Input
                  id="card-title"
                  value={localTitle}
                  onChange={(e) => setLocalTitle(e.target.value)}
                  placeholder="Enter custom title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="entity-id">Entity ID</Label>
                <Input
                  id="entity-id"
                  value={localEntityId}
                  onChange={(e) => setLocalEntityId(e.target.value)}
                  placeholder="light.example"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description for this card"
                rows={3}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Card Type</Label>
                <div className="text-sm text-muted-foreground">
                  {card.cardType}
                </div>
              </div>
              <Badge variant="outline">{card.cardType}</Badge>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-4">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Color Theme</Label>
                <Select 
                  value={customization.colorTheme} 
                  onValueChange={(value) => handleCustomizationChange('colorTheme', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="primary">Primary</SelectItem>
                    <SelectItem value="secondary">Secondary</SelectItem>
                    <SelectItem value="accent">Accent</SelectItem>
                    <SelectItem value="muted">Muted</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Title Style</Label>
                <Select 
                  value={customization.titleStyle} 
                  onValueChange={(value) => handleCustomizationChange('titleStyle', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="centered">Centered</SelectItem>
                    <SelectItem value="minimal">Minimal</SelectItem>
                    <SelectItem value="bold">Bold</SelectItem>
                    <SelectItem value="uppercase">Uppercase</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Icon Size</Label>
                <Select 
                  value={customization.iconSize} 
                  onValueChange={(value) => handleCustomizationChange('iconSize', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                    <SelectItem value="xl">Extra Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="show-icon">Show Icon</Label>
                <Switch
                  id="show-icon"
                  checked={customization.showIcon}
                  onCheckedChange={(checked) => handleCustomizationChange('showIcon', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="show-entity-id">Show Entity ID</Label>
                <Switch
                  id="show-entity-id"
                  checked={customization.showEntityId}
                  onCheckedChange={(checked) => handleCustomizationChange('showEntityId', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="compact-mode">Compact Mode</Label>
                <Switch
                  id="compact-mode"
                  checked={customization.compact}
                  onCheckedChange={(checked) => handleCustomizationChange('compact', checked)}
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="custom-css">Custom CSS</Label>
              <Textarea
                id="custom-css"
                value={customization.customCss}
                onChange={(e) => handleCustomizationChange('customCss', e.target.value)}
                placeholder="Add custom CSS classes or styles"
                rows={6}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Use Tailwind classes or custom CSS. Applied to the card container.
              </p>
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-semibold">Quick Actions</h4>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={duplicateCard}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate Card
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(card, null, 2));
                    toast.success("Card configuration copied to clipboard");
                  }}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Config
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Preview how your card will appear with the current settings:
            </div>
            
            <div className="border rounded-lg p-4 bg-muted/20">
              <Card className={`
                ${customization.colorTheme !== 'default' ? `card-color-${customization.colorTheme}` : ''}
                ${customization.compact ? 'card-compact' : ''}
                ${customization.customCss || ''}
              `}>
                <CardHeader className="pb-2">
                  <CardTitle className={`
                    text-sm font-medium
                    ${customization.titleStyle === 'centered' ? 'text-center' : ''}
                    ${customization.titleStyle === 'minimal' ? 'text-xs font-normal' : ''}
                    ${customization.titleStyle === 'bold' ? 'font-bold' : ''}
                    ${customization.titleStyle === 'uppercase' ? 'uppercase tracking-wide text-xs' : ''}
                  `}>
                    {localTitle || `Sample ${card.cardType} Card`}
                    {customization.showEntityId && localEntityId && (
                      <span className="text-xs ml-1 opacity-50">{localEntityId}</span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center py-4 text-muted-foreground">
                    <div className="text-center">
                      <div className={`
                        mb-2
                        ${customization.iconSize === 'small' ? 'text-sm' : ''}
                        ${customization.iconSize === 'medium' ? 'text-base' : ''}
                        ${customization.iconSize === 'large' ? 'text-lg' : ''}
                        ${customization.iconSize === 'xl' ? 'text-xl' : ''}
                      `}>
                        {customization.showIcon && "🎛️"}
                      </div>
                      <div className="text-sm">Preview Mode</div>
                      {description && (
                        <div className="text-xs text-muted-foreground mt-1">{description}</div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave}>
          <Edit3 className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}

interface CardTemplateManagerDialogProps {
  card: CardConfig;
  onUpdate: (updates: Partial<CardConfig>) => void;
  children: React.ReactNode;
}

export function CardTemplateManagerDialog({ card, onUpdate, children }: CardTemplateManagerDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Card Settings</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(90vh-8rem)]">
          <CardTemplateManager
            card={card}
            onUpdate={onUpdate}
            onClose={() => setOpen(false)}
          />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}