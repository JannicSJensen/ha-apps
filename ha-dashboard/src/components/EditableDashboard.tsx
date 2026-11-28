import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useKV } from '@github/spark/hooks';
import { Plus, Edit3, Save, X, GripVertical, Trash2, Eye, EyeOff, Settings, Layout, MagnifyingGlass } from "@phosphor-icons/react";
import { toast } from "sonner";
import { DashboardConfig, CardConfig, DashboardLayoutSettings, defaultLayoutSettings } from "../lib/types";
import { ErrorBoundary } from "./ErrorBoundary";
import { CardTemplateManagerDialog } from "./CardTemplateManager";
import { CardEditor } from "./CardEditor";
import { DashboardLayoutEditor } from "./DashboardLayoutEditor";
import { EntityBrowser } from "./EntityBrowser";

// Import available card templates
import { LightCard } from "./cards/LightCard";
import { SecurityCard } from "./cards/SecurityCard";
import { ClimateCard } from "./cards/ClimateCard";

// Import all HAKIT template cards
import {
  AlarmCard,
  BatteryCard,
  ButtonCard,
  CameraCard,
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

interface EditableDashboardProps {
  sectionId: string;
  title: string;
  children?: React.ReactNode;
}

interface EntitySelectorProps {
  onEntitySelect: (entityId: string, cardType: string) => void;
  onClose: () => void;
}

interface CardTemplateOption {
  type: string;
  name: string;
  description: string;
  icon: string;
  component: React.ComponentType<any>;
}

const CARD_TEMPLATES: CardTemplateOption[] = [
  // Core device control cards
  {
    type: 'light',
    name: 'Light Control',
    description: 'Control lights with dimming and color features',
    icon: '💡',
    component: LightCard
  },
  {
    type: 'climate',
    name: 'Climate Control', 
    description: 'Temperature and HVAC control card',
    icon: '🌡️',
    component: ClimateCard
  },
  {
    type: 'security',
    name: 'Security System',
    description: 'Arm/disarm security and view sensor status',
    icon: '🔒',
    component: SecurityCard
  },
  {
    type: 'thermostat',
    name: 'Thermostat',
    description: 'Advanced thermostat with heating/cooling modes',
    icon: '🌡️',
    component: ThermostatCard
  },
  {
    type: 'switch',
    name: 'Switch Control',
    description: 'Simple on/off switch control',
    icon: '🔌',
    component: SwitchCard
  },
  {
    type: 'button',
    name: 'Button Card',
    description: 'Trigger actions with customizable buttons',
    icon: '🔘',
    component: ButtonCard
  },
  {
    type: 'fan',
    name: 'Fan Controls',
    description: 'Control fan speed and oscillation',
    icon: '🌀',
    component: FanControlsCard
  },
  {
    type: 'cover',
    name: 'Cover Control',
    description: 'Control blinds, curtains, and garage doors',
    icon: '🚪',
    component: CoverCard
  },
  {
    type: 'lock',
    name: 'Lock Control',
    description: 'Lock and unlock smart locks',
    icon: '🔐',
    component: LockCard
  },
  {
    type: 'vacuum',
    name: 'Vacuum Control',
    description: 'Start, stop, and control robot vacuums',
    icon: '🤖',
    component: VacuumCard
  },
  
  // Monitoring and sensors
  {
    type: 'sensor',
    name: 'Sensor Display',
    description: 'Display sensor values and status',
    icon: '📊',
    component: SensorCard
  },
  {
    type: 'battery',
    name: 'Battery Monitor',
    description: 'Monitor device battery levels',
    icon: '🔋',
    component: BatteryCard
  },
  {
    type: 'weather',
    name: 'Weather Card',
    description: 'Current weather conditions',
    icon: '🌤️',
    component: WeatherCard
  },
  {
    type: 'weather_forecast',
    name: 'Weather Forecast',
    description: 'Multi-day weather forecast',
    icon: '🌦️',
    component: WeatherForecastCard
  },
  
  // Security and safety
  {
    type: 'alarm',
    name: 'Alarm Panel',
    description: 'Control alarm system and view status',
    icon: '🚨',
    component: AlarmCard
  },
  {
    type: 'person',
    name: 'Person Tracker',
    description: 'Track person location and presence',
    icon: '👤',
    component: PersonCard
  },
  {
    type: 'camera',
    name: 'Camera View',
    description: 'Live camera feed and snapshots',
    icon: '📹',
    component: CameraCard
  },
  
  // Media and entertainment
  {
    type: 'media_player',
    name: 'Media Player',
    description: 'Control music, TV, and media devices',
    icon: '🎵',
    component: MediaPlayerCard
  },
  
  // Advanced and utilities
  {
    type: 'trigger',
    name: 'Trigger Card',
    description: 'Execute Home Assistant automations',
    icon: '⚡',
    component: TriggerCard
  },
  {
    type: 'iframe',
    name: 'Web Frame',
    description: 'Embed external web content',
    icon: '🌐',
    component: IframeCard
  },
  {
    type: 'picture_entity',
    name: 'Picture Entity',
    description: 'Display entity state with custom images',
    icon: '🖼️',
    component: PictureEntityCard
  },
  {
    type: 'unavailable',
    name: 'Unavailable Card',
    description: 'Placeholder for unavailable entities',
    icon: '❌',
    component: UnavailableCard
  }
];

function EntitySelector({ onEntitySelect, onClose }: EntitySelectorProps) {
  const [entities, setEntities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [customEntityId, setCustomEntityId] = useState("");

  useEffect(() => {
    // Mock entities - in real implementation, fetch from Home Assistant
    const mockEntities = [
      { entity_id: 'light.living_room', friendly_name: 'Living Room Light', domain: 'light' },
      { entity_id: 'light.bedroom', friendly_name: 'Bedroom Light', domain: 'light' },
      { entity_id: 'climate.main_thermostat', friendly_name: 'Main Thermostat', domain: 'climate' },
      { entity_id: 'sensor.temperature', friendly_name: 'Temperature Sensor', domain: 'sensor' },
      { entity_id: 'alarm_control_panel.house', friendly_name: 'House Alarm', domain: 'alarm_control_panel' }
    ];
    
    setTimeout(() => {
      setEntities(mockEntities);
      setLoading(false);
    }, 500);
  }, []);

  const handleAddCard = () => {
    if (!selectedTemplate) {
      toast.error("Please select a card template");
      return;
    }

    const entityId = customEntityId || `${selectedTemplate}.example`;
    onEntitySelect(entityId, selectedTemplate);
    onClose();
  };

  const getRecommendedTemplate = (domain: string): string => {
    const domainMapping: Record<string, string> = {
      'light': 'light',
      'climate': 'climate',
      'alarm_control_panel': 'security'
    };
    return domainMapping[domain] || 'light';
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="templates" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="templates">Card Templates</TabsTrigger>
          <TabsTrigger value="entities">HA Entities</TabsTrigger>
        </TabsList>
        
        <TabsContent value="templates" className="space-y-4">
          <div className="space-y-2">
            <Label>Select Card Template</Label>
            <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a card template" />
              </SelectTrigger>
              <SelectContent>
                {CARD_TEMPLATES.map((template) => (
                  <SelectItem key={template.type} value={template.type}>
                    <div className="flex items-center gap-2">
                      <span>{template.icon}</span>
                      <div>
                        <div className="font-medium">{template.name}</div>
                        <div className="text-xs text-muted-foreground">{template.description}</div>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedTemplate && (
            <div className="space-y-2">
              <Label>Entity ID (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder={`${selectedTemplate}.example`}
                  value={customEntityId}
                  onChange={(e) => setCustomEntityId(e.target.value)}
                  className="flex-1"
                />
                <EntityBrowser
                  onSelect={(entityId) => setCustomEntityId(entityId)}
                  selectedEntityId={customEntityId}
                  title="Browse Home Assistant Entities"
                  cardType={selectedTemplate}
                  triggerButton={
                    <Button variant="outline" size="sm">
                      <MagnifyingGlass className="h-4 w-4" />
                    </Button>
                  }
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Leave empty to use a demo entity, or browse/enter your Home Assistant entity ID
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="entities" className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {entities.map((entity) => (
                  <Card 
                    key={entity.entity_id} 
                    className="cursor-pointer hover:bg-secondary/50 transition-colors"
                    onClick={() => {
                      const recommendedTemplate = getRecommendedTemplate(entity.domain);
                      setSelectedTemplate(recommendedTemplate);
                      setCustomEntityId(entity.entity_id);
                    }}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{entity.friendly_name}</div>
                          <div className="text-xs text-muted-foreground">{entity.entity_id}</div>
                        </div>
                        <Badge variant="outline">{entity.domain}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleAddCard} disabled={!selectedTemplate}>
          <Plus className="w-4 h-4 mr-2" />
          Add Card
        </Button>
      </div>
    </div>
  );
}

export function EditableDashboard({ sectionId, title, children }: EditableDashboardProps) {
  const [dashboardConfig, setDashboardConfig] = useKV<DashboardConfig>('dashboard-config', {});
  const [isEditing, setIsEditing] = useState(false);
  const [showEntitySelector, setShowEntitySelector] = useState(false);
  const [draggedCard, setDraggedCard] = useState<string | null>(null);

  const currentConfig = dashboardConfig[sectionId] || { 
    cards: [], 
    layout: defaultLayoutSettings 
  };

  const handleToggleEdit = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      toast.success("Edit mode enabled");
    } else {
      toast.success("Edit mode disabled");
    }
  };

  const handleLayoutUpdate = (layout: DashboardLayoutSettings) => {
    const updatedConfig = {
      ...dashboardConfig,
      [sectionId]: {
        ...currentConfig,
        layout
      }
    };
    setDashboardConfig(updatedConfig);
  };

  const handleAddEntity = (entityId: string, cardType: string) => {
    const newCard: CardConfig = {
      id: `${cardType}_${Date.now()}`,
      entityId,
      cardType: cardType as any,
      position: currentConfig.cards.length
    };

    const updatedConfig = {
      ...dashboardConfig,
      [sectionId]: {
        ...currentConfig,
        cards: [...currentConfig.cards, newCard]
      }
    };

    setDashboardConfig(updatedConfig);
    toast.success(`Added ${cardType} card`);
  };

  const handleRemoveCard = (cardId: string) => {
    const updatedConfig = {
      ...dashboardConfig,
      [sectionId]: {
        ...currentConfig,
        cards: currentConfig.cards.filter(card => card.id !== cardId)
      }
    };

    setDashboardConfig(updatedConfig);
    toast.success("Card removed");
  };

  const handleUpdateCard = (cardId: string, updates: Partial<CardConfig>) => {
    const updatedConfig = {
      ...dashboardConfig,
      [sectionId]: {
        ...currentConfig,
        cards: currentConfig.cards.map(card => 
          card.id === cardId ? { ...card, ...updates } : card
        )
      }
    };

    setDashboardConfig(updatedConfig);
  };

  const handleEntityChange = (cardId: string, newEntityId: string) => {
    const updatedConfig = {
      ...dashboardConfig,
      [sectionId]: {
        ...currentConfig,
        cards: currentConfig.cards.map(card => 
          card.id === cardId ? { ...card, entityId: newEntityId } : card
        )
      }
    };

    setDashboardConfig(updatedConfig);
    toast.success("Card entity updated");
  };

  const handleCardReorder = (dragIndex: number, hoverIndex: number) => {
    const cards = [...currentConfig.cards];
    const draggedCard = cards[dragIndex];
    cards.splice(dragIndex, 1);
    cards.splice(hoverIndex, 0, draggedCard);

    // Update positions
    const updatedCards = cards.map((card, index) => ({
      ...card,
      position: index
    }));

    const updatedConfig = {
      ...dashboardConfig,
      [sectionId]: {
        ...currentConfig,
        cards: updatedCards
      }
    };

    setDashboardConfig(updatedConfig);
  };

  const renderCard = (card: CardConfig, index: number) => {
    const template = CARD_TEMPLATES.find(t => t.type === card.cardType);
    if (!template) {
      return (
        <Card key={card.id} className="p-4">
          <div className="text-center text-muted-foreground">
            <div className="text-sm font-medium">Unknown Card Type</div>
            <div className="text-xs">{card.cardType}</div>
          </div>
        </Card>
      );
    }

    const CardComponent = template.component;
    const customization = card.customProps?.customization;

    return (
      <div
        key={card.id}
        className={`
          relative group 
          ${isEditing ? 'card-edit-mode' : ''} 
          ${customization?.compact ? 'card-compact' : ''}
          ${customization?.colorTheme && customization.colorTheme !== 'default' ? `card-color-${customization.colorTheme}` : ''}
          ${customization?.customCss || ''}
        `}
        draggable={isEditing}
        onDragStart={() => setDraggedCard(card.id)}
        onDragEnd={() => setDraggedCard(null)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (draggedCard && draggedCard !== card.id) {
            const dragIndex = currentConfig.cards.findIndex(c => c.id === draggedCard);
            handleCardReorder(dragIndex, index);
          }
        }}
      >
        {isEditing && (
          <>
            <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="flex gap-1">
                <CardEditor
                  cardId={card.id}
                  sectionId={sectionId}
                  entityId={card.entityId}
                  currentCardType={card.cardType}
                  currentTitle={card.customTitle}
                  onSave={(cardId, cardType, customTitle, customProps) => {
                    handleUpdateCard(cardId, { 
                      cardType: cardType as any, 
                      customTitle, 
                      customProps 
                    });
                  }}
                  onDelete={() => handleRemoveCard(card.id)}
                  onEntityChange={handleEntityChange}
                  triggerButton={
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0"
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  }
                />
                <CardTemplateManagerDialog
                  card={card}
                  onUpdate={(updates) => handleUpdateCard(card.id, updates)}
                >
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 w-6 p-0"
                  >
                    <Settings className="w-3 h-3" />
                  </Button>
                </CardTemplateManagerDialog>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 w-6 p-0"
                  onClick={() => handleRemoveCard(card.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
            <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
            </div>
          </>
        )}
        
        <ErrorBoundary fallback={
          <Card className="p-4">
            <div className="text-center text-muted-foreground">
              <div className="text-sm font-medium">Card Error</div>
              <div className="text-xs">{card.entityId}</div>
            </div>
          </Card>
        }>
          <CardComponent 
            entityId={card.entityId}
            title={card.customTitle}
            {...(card.customProps || {})}
          />
        </ErrorBoundary>
      </div>
    );
  };

  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between mb-4 px-4 pt-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <div className="flex items-center gap-2">
          {isEditing && (
            <DashboardLayoutEditor
              sectionId={sectionId}
              currentLayout={currentConfig.layout}
              onLayoutUpdate={handleLayoutUpdate}
            >
              <Button variant="outline" size="sm">
                <Layout className="w-4 h-4 mr-2" />
                Layout
              </Button>
            </DashboardLayoutEditor>
          )}
          
          <Button
            variant={isEditing ? "default" : "outline"}
            onClick={handleToggleEdit}
            size="sm"
          >
            {isEditing ? (
              <>
                <Save className="w-4 h-4 mr-2" />
                Done Editing
              </>
            ) : (
              <>
                <Edit3 className="w-4 h-4 mr-2" />
                Edit Page
              </>
            )}
          </Button>
          
          {isEditing && (
            <Button
              onClick={() => setShowEntitySelector(true)}
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Card
            </Button>
          )}
        </div>
      </div>

      <div className="px-4 pb-4">
        {currentConfig.cards.length > 0 ? (
          <div 
            className={`grid gap-4 ${
              currentConfig.layout.gridCols?.sm === 1 ? 'grid-cols-1' :
              currentConfig.layout.gridCols?.sm === 2 ? 'grid-cols-2' :
              currentConfig.layout.gridCols?.sm === 3 ? 'grid-cols-3' : 'grid-cols-1'
            } ${
              currentConfig.layout.gridCols?.md === 1 ? 'md:grid-cols-1' :
              currentConfig.layout.gridCols?.md === 2 ? 'md:grid-cols-2' :
              currentConfig.layout.gridCols?.md === 3 ? 'md:grid-cols-3' :
              currentConfig.layout.gridCols?.md === 4 ? 'md:grid-cols-4' : 'md:grid-cols-2'
            } ${
              currentConfig.layout.gridCols?.lg === 1 ? 'lg:grid-cols-1' :
              currentConfig.layout.gridCols?.lg === 2 ? 'lg:grid-cols-2' :
              currentConfig.layout.gridCols?.lg === 3 ? 'lg:grid-cols-3' :
              currentConfig.layout.gridCols?.lg === 4 ? 'lg:grid-cols-4' :
              currentConfig.layout.gridCols?.lg === 5 ? 'lg:grid-cols-5' :
              currentConfig.layout.gridCols?.lg === 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-3'
            } ${
              currentConfig.layout.gridCols?.xl === 1 ? 'xl:grid-cols-1' :
              currentConfig.layout.gridCols?.xl === 2 ? 'xl:grid-cols-2' :
              currentConfig.layout.gridCols?.xl === 3 ? 'xl:grid-cols-3' :
              currentConfig.layout.gridCols?.xl === 4 ? 'xl:grid-cols-4' :
              currentConfig.layout.gridCols?.xl === 5 ? 'xl:grid-cols-5' :
              currentConfig.layout.gridCols?.xl === 6 ? 'xl:grid-cols-6' :
              currentConfig.layout.gridCols?.xl === 7 ? 'xl:grid-cols-7' :
              currentConfig.layout.gridCols?.xl === 8 ? 'xl:grid-cols-8' : 'xl:grid-cols-4'
            } ${currentConfig.layout.gapSize === 'small' ? 'gap-2' : 
                currentConfig.layout.gapSize === 'large' ? 'gap-6' : 'gap-4'
            }`}
          >
            {currentConfig.cards
              .sort((a, b) => a.position - b.position)
              .map((card, index) => renderCard(card, index))}
          </div>
        ) : !isEditing ? (
          <div className="text-center py-12">
            <div className="text-muted-foreground">
              <div className="text-lg mb-2">No cards configured</div>
              <div className="text-sm">Enable edit mode to add cards to this dashboard</div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed border-muted-foreground/50 rounded-lg">
            <div className="text-muted-foreground">
              <Plus className="w-8 h-8 mx-auto mb-2" />
              <div className="text-lg mb-2">Add your first card</div>
              <Button onClick={() => setShowEntitySelector(true)}>
                Add Card
              </Button>
            </div>
          </div>
        )}
        
        {children}
      </div>

      <Dialog open={showEntitySelector} onOpenChange={setShowEntitySelector}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Card to {title}</DialogTitle>
          </DialogHeader>
          <EntitySelector
            onEntitySelect={handleAddEntity}
            onClose={() => setShowEntitySelector(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}