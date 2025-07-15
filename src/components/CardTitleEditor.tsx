import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Type, Palette, Settings2, Trash2, Save, X } from "@phosphor-icons/react";
import { CardConfig } from "@/lib/types";

interface CardTitleEditorProps {
  cardId: string;
  currentTitle?: string;
  currentCardType: string;
  entityId: string;
  onSave: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onDelete: (cardId: string) => void;
  triggerButton?: React.ReactNode;
}

const CARD_TYPES = [
  { value: 'light', label: 'Light Card', icon: '💡' },
  { value: 'climate', label: 'Climate Card', icon: '🌡️' },
  { value: 'security', label: 'Security Card', icon: '🔒' },
  { value: 'sensor', label: 'Sensor Card', icon: '📊' },
  { value: 'media', label: 'Media Player', icon: '🎵' },
  { value: 'camera', label: 'Camera Card', icon: '📹' },
  { value: 'alarm', label: 'Alarm Card', icon: '🚨' },
  { value: 'cover', label: 'Cover Card', icon: '🪟' },
  { value: 'vacuum', label: 'Vacuum Card', icon: '🤖' },
  { value: 'weather', label: 'Weather Card', icon: '🌤️' }
];

const TITLE_STYLES = [
  { value: 'default', label: 'Default' },
  { value: 'centered', label: 'Centered' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'bold', label: 'Bold' },
  { value: 'uppercase', label: 'Uppercase' }
];

const CARD_COLORS = [
  { value: 'default', label: 'Default', color: 'bg-card' },
  { value: 'primary', label: 'Primary', color: 'bg-primary/10' },
  { value: 'secondary', label: 'Secondary', color: 'bg-secondary/10' },
  { value: 'accent', label: 'Accent', color: 'bg-accent/10' },
  { value: 'muted', label: 'Muted', color: 'bg-muted' },
  { value: 'destructive', label: 'Warning', color: 'bg-destructive/10' }
];

export function CardTitleEditor({
  cardId,
  currentTitle,
  currentCardType,
  entityId,
  onSave,
  onDelete,
  triggerButton
}: CardTitleEditorProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(currentTitle || '');
  const [cardType, setCardType] = useState(currentCardType);
  const [titleStyle, setTitleStyle] = useState('default');
  const [cardColor, setCardColor] = useState('default');
  const [showIcon, setShowIcon] = useState(true);
  const [iconSize, setIconSize] = useState([20]);
  const [description, setDescription] = useState('');
  const [compactMode, setCompactMode] = useState(false);
  
  const handleSave = () => {
    const customProps = {
      titleStyle,
      cardColor,
      showIcon,
      iconSize: iconSize[0],
      description,
      compactMode
    };
    
    onSave(cardId, cardType, title || undefined, customProps);
    setOpen(false);
  };

  const handleDelete = () => {
    onDelete(cardId);
    setOpen(false);
  };

  const resetToDefaults = () => {
    setTitle('');
    setCardType(currentCardType);
    setTitleStyle('default');
    setCardColor('default');
    setShowIcon(true);
    setIconSize([20]);
    setDescription('');
    setCompactMode(false);
  };

  const selectedCardType = CARD_TYPES.find(type => type.value === cardType);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {triggerButton || (
          <Button variant="outline" size="sm" className="gap-2">
            <Type className="h-4 w-4" />
            Edit Card
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[520px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            Customize Card
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Entity Information */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Entity</Label>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                {entityId}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Card Type Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Card Type</Label>
            <Select value={cardType} onValueChange={setCardType}>
              <SelectTrigger>
                <SelectValue placeholder="Select card type" />
              </SelectTrigger>
              <SelectContent>
                {CARD_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <span>{type.icon}</span>
                      <span>{type.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title Customization */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Title Customization</Label>
            
            <div className="space-y-2">
              <Label htmlFor="custom-title" className="text-xs">Custom Title</Label>
              <Input
                id="custom-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter custom title (leave empty for default)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="title-style" className="text-xs">Title Style</Label>
              <Select value={titleStyle} onValueChange={setTitleStyle}>
                <SelectTrigger>
                  <SelectValue placeholder="Select title style" />
                </SelectTrigger>
                <SelectContent>
                  {TITLE_STYLES.map(style => (
                    <SelectItem key={style.value} value={style.value}>
                      {style.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-xs">Description (optional)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description for this card..."
                rows={2}
              />
            </div>
          </div>

          <Separator />

          {/* Appearance Settings */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Appearance</Label>
            
            <div className="space-y-2">
              <Label htmlFor="card-color" className="text-xs">Card Color</Label>
              <Select value={cardColor} onValueChange={setCardColor}>
                <SelectTrigger>
                  <SelectValue placeholder="Select card color" />
                </SelectTrigger>
                <SelectContent>
                  {CARD_COLORS.map(color => (
                    <SelectItem key={color.value} value={color.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded-full ${color.color} border`} />
                        <span>{color.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-xs">Show Icon</Label>
                <p className="text-xs text-muted-foreground">Display entity icon</p>
              </div>
              <Switch
                checked={showIcon}
                onCheckedChange={setShowIcon}
              />
            </div>

            {showIcon && (
              <div className="space-y-2">
                <Label className="text-xs">Icon Size</Label>
                <div className="flex items-center gap-4">
                  <Slider
                    value={iconSize}
                    onValueChange={setIconSize}
                    max={32}
                    min={12}
                    step={2}
                    className="flex-1"
                  />
                  <span className="text-xs text-muted-foreground w-8">{iconSize[0]}px</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-xs">Compact Mode</Label>
                <p className="text-xs text-muted-foreground">Reduce card padding</p>
              </div>
              <Switch
                checked={compactMode}
                onCheckedChange={setCompactMode}
              />
            </div>
          </div>

          <Separator />

          {/* Preview */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Preview</Label>
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className={`text-sm font-medium ${
                titleStyle === 'centered' ? 'text-center' :
                titleStyle === 'minimal' ? 'text-xs' :
                titleStyle === 'bold' ? 'font-bold' :
                titleStyle === 'uppercase' ? 'uppercase tracking-wide' : ''
              }`}>
                {title || 'Default Title'}
              </div>
              {description && (
                <div className="text-xs text-muted-foreground mt-1">
                  {description}
                </div>
              )}
              <div className="text-xs text-muted-foreground mt-2">
                {selectedCardType?.label} • {entityId}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={resetToDefaults}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              Reset
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}