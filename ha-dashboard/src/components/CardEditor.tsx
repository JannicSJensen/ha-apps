import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CardGrid } from "./cards/CardGrid";
import { EntityBrowser } from "./EntityBrowser";
import { Pencil, Trash2, Save, X, MagnifyingGlass } from "@phosphor-icons/react";
import { useKV } from '@github/spark/hooks';
import { CardConfig } from "@/lib/types";
import { useHAEntities } from "@/lib/ha-service";
import { toast } from "sonner";

// Import all card templates
import { LightCard } from "./cards/LightCard";
import { ClimateCard } from "./cards/ClimateCard";
import { SecurityCard } from "./cards/SecurityCard";
import {
  AlarmCard,
  BatteryCard,
  ButtonCard,
  CameraCard,
  ClimateCard as ClimateTemplateCard,
  CoverCard,
  FanControlsCard,
  IframeCard,
  LockCard,
  MediaPlayerCard,
  PersonCard,
  PictureEntityCard,
  SensorCard,
  SwitchCard,
  ThermostatCard,
  TriggerCard,
  UnavailableCard,
  VacuumCard,
  WeatherCard,
  WeatherForecastCard
} from "./templates";

interface CardEditorProps {
  cardId: string;
  sectionId: string;
  entityId: string;
  currentCardType?: string;
  currentTitle?: string;
  onSave: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onDelete: (cardId: string) => void;
  onEntityChange?: (cardId: string, newEntityId: string) => void;
  triggerButton?: React.ReactNode;
}

const cardTypes = [
  // Core device control cards
  { id: 'light', name: 'Light Card', category: 'lighting' },
  { id: 'switch', name: 'Switch Card', category: 'lighting' },
  { id: 'button', name: 'Button Card', category: 'lighting' },
  
  // Climate and environment
  { id: 'climate', name: 'Climate Card', category: 'climate' },
  { id: 'thermostat', name: 'Thermostat Card', category: 'climate' },
  { id: 'fan', name: 'Fan Controls Card', category: 'climate' },
  { id: 'weather', name: 'Weather Card', category: 'climate' },
  { id: 'weather_forecast', name: 'Weather Forecast Card', category: 'climate' },
  
  // Security and safety
  { id: 'security', name: 'Security Card', category: 'security' },
  { id: 'alarm', name: 'Alarm Card', category: 'security' },
  { id: 'camera', name: 'Camera Card', category: 'security' },
  { id: 'lock', name: 'Lock Card', category: 'security' },
  { id: 'person', name: 'Person Card', category: 'security' },
  
  // Sensors and monitoring
  { id: 'sensor', name: 'Sensor Card', category: 'sensors' },
  { id: 'battery', name: 'Battery Card', category: 'sensors' },
  
  // Media and entertainment
  { id: 'media', name: 'Media Player Card', category: 'media' },
  
  // Automation and controls
  { id: 'cover', name: 'Cover Card', category: 'automation' },
  { id: 'vacuum', name: 'Vacuum Card', category: 'automation' },
  { id: 'trigger', name: 'Trigger Card', category: 'automation' },
  
  // Utilities and advanced
  { id: 'iframe', name: 'Web Frame Card', category: 'utilities' },
  { id: 'picture_entity', name: 'Picture Entity Card', category: 'utilities' },
  { id: 'unavailable', name: 'Unavailable Card', category: 'utilities' }
];

const categories = [
  { id: 'all', name: 'All' },
  { id: 'lighting', name: 'Lighting' },
  { id: 'climate', name: 'Climate' },
  { id: 'security', name: 'Security' },
  { id: 'sensors', name: 'Sensors' },
  { id: 'media', name: 'Media' },
  { id: 'automation', name: 'Automation' },
  { id: 'utilities', name: 'Utilities' }
];

export function CardEditor({ 
  cardId, 
  sectionId, 
  entityId, 
  currentCardType = 'light',
  currentTitle,
  onSave, 
  onDelete,
  onEntityChange,
  triggerButton 
}: CardEditorProps) {
  const [open, setOpen] = useState(false);
  const [selectedCardType, setSelectedCardType] = useState(currentCardType);
  const [customTitle, setCustomTitle] = useState(currentTitle || '');
  const [selectedEntityId, setSelectedEntityId] = useState(entityId);
  const [activeTab, setActiveTab] = useState('all');
  const { entities } = useHAEntities();
  
  // Get entity information
  const entity = entities?.[selectedEntityId];
  const entityName = entity?.attributes?.friendly_name || selectedEntityId;
  
  useEffect(() => {
    if (open) {
      setSelectedCardType(currentCardType);
      setCustomTitle(currentTitle || '');
      setSelectedEntityId(entityId);
    }
  }, [open, currentCardType, currentTitle, entityId]);

  const handleSave = () => {
    // If entity ID has changed, call the onEntityChange callback if provided
    if (selectedEntityId !== entityId && onEntityChange) {
      onEntityChange(cardId, selectedEntityId);
    }
    
    onSave(cardId, selectedCardType, customTitle.trim() || undefined, {
      entityId: selectedEntityId
    });
    setOpen(false);
    toast.success('Card updated successfully');
  };

  const handleDelete = () => {
    onDelete(cardId);
    setOpen(false);
    toast.success('Card deleted successfully');
  };

  const renderPreviewCard = (cardType: string) => {
    const displayName = customTitle || entityName;
    
    switch (cardType) {
      case 'light':
        return <LightCard name={displayName} entityId={selectedEntityId} />;
      case 'climate':
        return <ClimateTemplateCard name={displayName} entityId={selectedEntityId} currentTemp={21} />;
      case 'security':
        return <SecurityCard name={displayName} entityId={selectedEntityId} />;
      case 'sensor':
        return <SensorCard name={displayName} icon="temperature" initialValue={24.5} unit="°C" />;
      case 'media':
        return <MediaPlayerCard name={displayName} />;
      case 'camera':
        return <CameraCard name={displayName} showControls={true} />;
      case 'alarm':
        return <AlarmCard name={displayName} initialState="disarmed" />;
      case 'cover':
        return <CoverCard name={displayName} initialPosition={50} />;
      case 'vacuum':
        return <VacuumCard name={displayName} />;
      case 'weather':
        return <WeatherCard name={displayName} />;
      default:
        return <LightCard name={displayName} entityId={selectedEntityId} />;
    }
  };

  const getFilteredCardTypes = () => {
    if (activeTab === 'all') return cardTypes;
    return cardTypes.filter(card => card.category === activeTab);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {triggerButton || (
          <Button variant="ghost" size="sm">
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Card: {entityName}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Card Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Custom Title (optional)</Label>
                <Input
                  id="title"
                  placeholder={entityName}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Leave empty to use entity's friendly name
                </p>
              </div>

              <div>
                <Label>Entity ID</Label>
                <div className="flex gap-2">
                  <Input
                    value={selectedEntityId}
                    onChange={(e) => setSelectedEntityId(e.target.value)}
                    placeholder="e.g., light.living_room"
                    className="flex-1"
                  />
                  <EntityBrowser
                    onSelect={setSelectedEntityId}
                    selectedEntityId={selectedEntityId}
                    title="Browse Home Assistant Entities"
                    cardType={selectedCardType}
                    triggerButton={
                      <Button variant="outline" size="sm">
                        <MagnifyingGlass className="h-4 w-4" />
                      </Button>
                    }
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Current: {entityName} • Click browse button to explore entities with smart recommendations
                </p>
              </div>
              
              <div>
                <Label>Card Type</Label>
                <Select value={selectedCardType} onValueChange={setSelectedCardType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {cardTypes.map(cardType => (
                      <SelectItem key={cardType.id} value={cardType.id}>
                        {cardType.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Choose the best card template for this entity
                </p>
              </div>
            </div>
            
            {/* Live Preview */}
            <div>
              <Label>Live Preview</Label>
              <div className="mt-2 p-4 border rounded-lg bg-muted/20">
                <div className="max-w-sm">
                  {renderPreviewCard(selectedCardType)}
                </div>
              </div>
            </div>
          </div>

          {/* Card Type Selection */}
          <div>
            <Label>Choose Card Template</Label>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
              <TabsList className="grid w-full grid-cols-7">
                {categories.map(category => (
                  <TabsTrigger key={category.id} value={category.id} className="text-xs">
                    {category.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              
              <TabsContent value={activeTab} className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getFilteredCardTypes().map(cardType => (
                    <Card 
                      key={cardType.id} 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedCardType === cardType.id 
                          ? 'ring-2 ring-primary bg-primary/5' 
                          : 'hover:bg-muted/30'
                      }`}
                      onClick={() => setSelectedCardType(cardType.id)}
                    >
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">{cardType.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="scale-75 origin-top">
                          {renderPreviewCard(cardType.id)}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
          {/* Actions */}
          <div className="flex justify-between items-center pt-4 border-t">
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete Card
            </Button>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}