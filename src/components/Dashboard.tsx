import { useState, useEffect, useRef, useCallback } from "react";
import { CardGrid } from "./cards/CardGrid";
import { DragDropCardGrid } from "./DragDropCardGrid";
import { LightCard } from "./cards/LightCard";
import { ClimateCard } from "./cards/ClimateCard";
import { SecurityCard } from "./cards/SecurityCard";
import { ConnectionSetup } from "./ConnectionSetup";
import { useHAConnection, useHAEntities } from "@/lib/ha-service";
import { HADeviceSelector } from "./HADeviceSelector";
import { Button } from "@/components/ui/button";
import { PlusCircle, Sliders } from "@phosphor-icons/react";
import { DeviceManagement } from "./DeviceManagement";
import { EmptyStateDeviceList } from "./EmptyStateDeviceList";
import { RoomGroupsView } from "./room-grouping/RoomGroupsView";
import { Settings } from "./Settings";
import { Templates } from "./Templates";
import { useKV } from '@github/spark/hooks';
import { NavItem } from "./Sidebar";
import { DashboardLayoutEditor } from "./DashboardLayoutEditor";
import { defaultLayoutSettings, CardConfig, DashboardConfig } from "@/lib/types";
import { EditableCard } from "./EditableCard";
import { DashboardEditorControls } from "./DashboardEditorControls";
import { AutomatedDeviceDiscovery } from "./AutomatedDeviceDiscovery";
import { IntelligentGrouping } from "./IntelligentGrouping";
import { DeviceAnalytics } from "./DeviceAnalytics";
import { DeviceDiscoverySummary } from "./DeviceDiscoverySummary";
import { DragDropTest } from "./DragDropTest";
import { DragDropTestSimple } from "./DragDropTestSimple";

interface DashboardProps {
  activeSection: string;
}

export function Dashboard({ activeSection }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  
  // Initialize HA connection and entities safely 
  const haConnection = useHAConnection();
  const haEntities = useHAEntities();
  
  const connectionState = haConnection.connectionState;
  const hasCredentials = haConnection.hasCredentials;
  const entities = haEntities.entities;

  // Set loading to false after initial render
  useEffect(() => {
    setLoading(false);
  }, []);

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  const addDeviceRef = useRef<HTMLButtonElement>(null);
  
  // Load menu items for section validation
  const [navItems] = useKV<NavItem[]>("menu-items", []);
  const activeMenuItem = navItems.find(item => item.id === activeSection);
  const dashboardType = activeMenuItem?.dashboardType || 'default';
  
  // Get the layout settings from the active menu item or use default
  const layoutSettings = activeMenuItem?.layoutSettings || defaultLayoutSettings;
  
  // Store entity configurations for each section (legacy support)
  const [sectionEntities, setSectionEntities] = useKV("section-entities", {
    overview: [],
    lights: [],
    climate: [],
    security: []
  });
  
  // New card configuration system
  const [dashboardConfig, setDashboardConfig] = useKV<DashboardConfig>("dashboard-config", {});
  
  // Dashboard editor state
  const [isEditing, setIsEditing] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [editingConfig, setEditingConfig] = useState<DashboardConfig>({});
  
  // Initialize editing config when entering edit mode
  useEffect(() => {
    if (isEditing) {
      setEditingConfig(dashboardConfig);
      setHasUnsavedChanges(false);
    }
  }, [isEditing, dashboardConfig]);
  
  const handleEditModeChange = (editing: boolean) => {
    if (!editing && hasUnsavedChanges) {
      // Show confirmation dialog or auto-save
      setHasUnsavedChanges(false);
    }
    setIsEditing(editing);
  };
  
  const handleSaveDashboard = () => {
    setDashboardConfig(editingConfig);
    setIsEditing(false);
    setHasUnsavedChanges(false);
  };
  
  const handleCancelEdit = () => {
    setEditingConfig(dashboardConfig);
    setIsEditing(false);
    setHasUnsavedChanges(false);
  };
  
  const handleCardUpdate = (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => {
    setEditingConfig(current => {
      const section = current[activeSection] || { cards: [], layout: layoutSettings };
      const cardIndex = section.cards.findIndex(card => card.id === cardId);
      
      if (cardIndex >= 0) {
        const updatedCards = [...section.cards];
        updatedCards[cardIndex] = {
          ...updatedCards[cardIndex],
          cardType: cardType as any,
          customTitle,
          customProps
        };
        
        return {
          ...current,
          [activeSection]: {
            ...section,
            cards: updatedCards
          }
        };
      }
      
      return current;
    });
    setHasUnsavedChanges(true);
  };
  
  const handleCardDelete = (cardId: string) => {
    setEditingConfig(current => {
      const section = current[activeSection] || { cards: [], layout: layoutSettings };
      const updatedCards = section.cards.filter(card => card.id !== cardId);
      
      return {
        ...current,
        [activeSection]: {
          ...section,
          cards: updatedCards
        }
      };
    });
    setHasUnsavedChanges(true);
  };
  
  const handleCardReorder = (cardId: string, direction: 'up' | 'down') => {
    setEditingConfig(current => {
      const section = current[activeSection] || { cards: [], layout: layoutSettings };
      const cardIndex = section.cards.findIndex(card => card.id === cardId);
      
      if (cardIndex >= 0) {
        const updatedCards = [...section.cards];
        const newIndex = direction === 'up' ? cardIndex - 1 : cardIndex + 1;
        
        if (newIndex >= 0 && newIndex < updatedCards.length) {
          [updatedCards[cardIndex], updatedCards[newIndex]] = [updatedCards[newIndex], updatedCards[cardIndex]];
          
          // Update positions
          updatedCards.forEach((card, index) => {
            card.position = index;
          });
          
          return {
            ...current,
            [activeSection]: {
              ...section,
              cards: updatedCards
            }
          };
        }
      }
      
      return current;
    });
    setHasUnsavedChanges(true);
  };

  const handleCardsReorder = (reorderedCards: CardConfig[]) => {
    setEditingConfig(current => {
      const section = current[activeSection] || { cards: [], layout: layoutSettings };
      
      return {
        ...current,
        [activeSection]: {
          ...section,
          cards: reorderedCards
        }
      };
    });
    setHasUnsavedChanges(true);
  };
  
  // Helper to determine default card type based on entity domain
  const getDefaultCardType = useCallback((entityId: string): CardConfig['cardType'] => {
    if (entityId.startsWith('light.')) return 'light';
    if (entityId.startsWith('climate.')) return 'climate';
    if (entityId.startsWith('lock.')) return 'security';
    if (entityId.startsWith('sensor.')) return 'sensor';
    if (entityId.startsWith('media_player.')) return 'media';
    if (entityId.startsWith('camera.')) return 'camera';
    if (entityId.startsWith('alarm_control_panel.')) return 'alarm';
    if (entityId.startsWith('cover.')) return 'cover';
    if (entityId.startsWith('vacuum.')) return 'vacuum';
    if (entityId.startsWith('weather.')) return 'weather';
    return 'light';
  }, []);

  // Helper to convert entity list to card configs (for legacy support)
  const legacyEntitiesToCards = useCallback((entityIds: string[]): CardConfig[] => {
    return entityIds.map((entityId, index) => ({
      id: `${entityId}-${index}`,
      entityId,
      cardType: getDefaultCardType(entityId),
      position: index
    }));
  }, [getDefaultCardType]);

  // Get current section config
  const currentSectionConfig = (isEditing ? editingConfig : dashboardConfig)[activeSection];
  const currentCards = currentSectionConfig?.cards || [];
  
  // If no cards but have legacy entities, show migrated cards
  const displayCards = currentCards.length === 0 && sectionEntities[activeSection]?.length > 0 
    ? legacyEntitiesToCards(sectionEntities[activeSection])
    : currentCards;
  
  // Migrate legacy entities to new card system on first load
  useEffect(() => {
    if (displayCards.length === 0 && sectionEntities[activeSection]?.length > 0) {
      const legacyCards = legacyEntitiesToCards(sectionEntities[activeSection]);
      if (legacyCards.length > 0) {
        setDashboardConfig(current => ({
          ...current,
          [activeSection]: {
            cards: legacyCards,
            layout: layoutSettings
          }
        }));
      }
    }
  }, [activeSection, displayCards.length, sectionEntities, layoutSettings, legacyEntitiesToCards]);
  
  // Trigger device selector dialog from other components
  const openDeviceSelector = () => {
    if (addDeviceRef.current) {
      addDeviceRef.current.click();
    } else {
      // Fallback using custom event
      const event = new CustomEvent('open-device-selector', { 
        detail: { section: activeSection } 
      });
      document.dispatchEvent(event);
    }
  };
  
  useEffect(() => {
    // Simulate loading data for the section
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [activeSection]);

  // If dashboard error, show error message
  if (dashboardError) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="text-center p-6 bg-destructive/10 border border-destructive/20 rounded-lg">
          <h2 className="text-lg font-semibold text-destructive mb-2">Dashboard Error</h2>
          <p className="text-sm text-muted-foreground mb-4">{dashboardError}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  // If not connected, show connection setup
  if (!connectionState.connected && !connectionState.reconnecting) {
    if (!hasCredentials) {
      return <ConnectionSetup />;
    }
    
    return (
      <div className="flex justify-center items-center h-full">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Connecting to Home Assistant...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }
  
  const addEntity = (section: string, entityId: string) => {
    setSectionEntities(current => {
      // Clone the current state to avoid mutating it directly
      const updated = { ...current };
      
      // Initialize the section array if it doesn't exist
      if (!updated[section]) {
        updated[section] = [];
      }
      
      // Add the entity if it's not already in the array
      if (!updated[section].includes(entityId)) {
        updated[section] = [...updated[section], entityId];
        
        // Auto-add to category dashboard based on entity type
        const entityDomain = entityId.split('.')[0];
        
        // Define section to domain mappings
        const domainToSection = {
          'light': 'lights',
          'climate': 'climate',
          'lock': 'security'
        };
        
        const categorySection = domainToSection[entityDomain as keyof typeof domainToSection];
        
        // If this entity's domain matches a category and it's not already being added to that category
        if (categorySection && categorySection !== section && !updated[categorySection]?.includes(entityId)) {
          // Add to the corresponding category dashboard
          updated[categorySection] = [...(updated[categorySection] || []), entityId];
        }
      }
      
      return updated;
    });
    
    // Also add to new card config system
    const cardId = `${entityId}-${Date.now()}`;
    const cardType = getDefaultCardType(entityId);
    
    setDashboardConfig(current => {
      const sectionConfig = current[section] || { cards: [], layout: layoutSettings };
      const newCard: CardConfig = {
        id: cardId,
        entityId,
        cardType,
        position: sectionConfig.cards.length
      };
      
      return {
        ...current,
        [section]: {
          ...sectionConfig,
          cards: [...sectionConfig.cards, newCard]
        }
      };
    });
  };

  // Special cases for built-in sections or specific dashboard types
  if (activeSection === "settings") {
    return <Settings />;
  } else if (activeSection === "templates") {
    return <Templates />;
  } else if (activeSection === "device-discovery") {
    return <AutomatedDeviceDiscovery />;
  } else if (activeSection === "intelligent-grouping") {
    return <IntelligentGrouping />;
  } else if (activeSection === "device-analytics") {
    return <DeviceAnalytics />;
  } else if (activeSection === "drag-drop-test") {
    return <DragDropTestSimple />;
  } else if (activeSection === "drag-drop-test-full") {
    return <DragDropTest />;
  } else if (dashboardType === "rooms" || activeSection === "rooms") {
    return <RoomGroupsView />;
  } else if (dashboardType === "default") {
    switch (activeSection) {
      case "overview":
        return (
          <div className="space-y-6">
            {layoutSettings.showTitle !== false && (
              <div className="flex justify-between items-center">
                <h1 className="text-2xl font-heading font-bold">Overview</h1>
                <div className="flex items-center gap-2">
                  <HADeviceSelector
                    section="overview"
                    onSelect={(entityId) => addEntity("overview", entityId)}
                    triggerButton={
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex items-center gap-1"
                        ref={activeSection === "overview" ? addDeviceRef : undefined}
                      >
                        <PlusCircle className="h-4 w-4" /> Add Device
                      </Button>
                    }
                  />
                  <DeviceManagement />
                  <DashboardLayoutEditor section={activeSection} />
                </div>
              </div>
            )}
            
            <DashboardEditorControls
              isEditing={isEditing}
              onEditModeChange={handleEditModeChange}
              onSave={handleSaveDashboard}
              onCancel={handleCancelEdit}
              hasChanges={hasUnsavedChanges}
              cards={displayCards}
              sectionId={activeSection}
              onCardUpdate={handleCardUpdate}
              onCardDelete={handleCardDelete}
              onCardReorder={handleCardsReorder}
            />
            
            {/* Device Discovery Summary for Overview */}
            <DeviceDiscoverySummary />
            
            <DragDropCardGrid
              cards={displayCards}
              sectionId={activeSection}
              layout={layoutSettings}
              isEditing={isEditing}
              onCardUpdate={handleCardUpdate}
              onCardDelete={handleCardDelete}
              onCardReorder={handleCardsReorder}
            >
              {connectionState.connected && displayCards.length === 0 && sectionEntities.overview && sectionEntities.overview.length > 0 ? (
                // Legacy support - show old entity cards
                sectionEntities.overview.map(entityId => {
                  if (!entities) return null;
                  const entity = entities[entityId];
                  if (!entity) return null;
                  
                  // Render different card types based on entity domain
                  if (entityId.startsWith('light.')) {
                    return <LightCard key={entityId} name={entity.attributes.friendly_name || entityId} entityId={entityId} />;
                  } else if (entityId.startsWith('climate.')) {
                    return <ClimateCard key={entityId} name={entity.attributes.friendly_name || entityId} entityId={entityId} currentTemp={entity.attributes.current_temperature || 21} />;
                  } else if (entityId.startsWith('lock.')) {
                    return <SecurityCard key={entityId} name={entity.attributes.friendly_name || entityId} entityId={entityId} />;
                  }
                  
                  return null;
                })
              ) : connectionState.connected && displayCards.length === 0 ? (
                <EmptyStateDeviceList 
                  section="overview"
                  entityIds={sectionEntities.overview || []}
                  onAddDevice={openDeviceSelector}
                />
              ) : !connectionState.connected ? (
                // Fall back to demo cards when not connected
                <>
                  <LightCard name="Living Room Lights" initialState={true} initialBrightness={75} />
                  <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
                  <SecurityCard name="Front Door" />
                  <LightCard name="Kitchen Lights" initialBrightness={100} />
                </>
              ) : null}
            </DragDropCardGrid>
          </div>
        );
        
      case "lights":
        return (
          <div className="space-y-6">
            {layoutSettings.showTitle !== false && (
              <div className="flex justify-between items-center">
                <h1 className="text-2xl font-heading font-bold">Lights</h1>
                <div className="flex items-center gap-2">
                  <HADeviceSelector
                    domain="light"
                    section="lights"
                    onSelect={(entityId) => addEntity("lights", entityId)}
                    triggerButton={
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex items-center gap-1"
                        ref={activeSection === "lights" ? addDeviceRef : undefined}
                      >
                        <PlusCircle className="h-4 w-4" /> Add Light
                      </Button>
                    }
                  />
                  <DeviceManagement />
                  <DashboardLayoutEditor section={activeSection} />
                </div>
              </div>
            )}
            
            <DashboardEditorControls
              isEditing={isEditing}
              onEditModeChange={handleEditModeChange}
              onSave={handleSaveDashboard}
              onCancel={handleCancelEdit}
              hasChanges={hasUnsavedChanges}
              cards={displayCards}
              sectionId={activeSection}
              onCardUpdate={handleCardUpdate}
              onCardDelete={handleCardDelete}
              onCardReorder={handleCardsReorder}
            />
            
            <DragDropCardGrid
              cards={displayCards}
              sectionId={activeSection}
              layout={layoutSettings}
              isEditing={isEditing}
              onCardUpdate={handleCardUpdate}
              onCardDelete={handleCardDelete}
              onCardReorder={handleCardsReorder}
            >
              {connectionState.connected && displayCards.length === 0 && sectionEntities.lights && sectionEntities.lights.length > 0 ? (
                // Legacy support - show old entity cards
                sectionEntities.lights.map(entityId => {
                  if (!entities) return null;
                  const entity = entities[entityId];
                  if (!entity) return null;
                  
                  return <LightCard 
                    key={entityId} 
                    name={entity.attributes.friendly_name || entityId} 
                    entityId={entityId} 
                  />;
                })
              ) : connectionState.connected && displayCards.length === 0 ? (
                <EmptyStateDeviceList 
                  section="lights"
                  entityIds={sectionEntities.lights || []}
                  onAddDevice={openDeviceSelector}
                />
              ) : !connectionState.connected ? (
                // Fall back to demo cards when not connected
                <>
                  <LightCard name="Living Room" initialState={true} initialBrightness={75} />
                  <LightCard name="Kitchen" initialBrightness={100} />
                  <LightCard name="Bedroom" />
                  <LightCard name="Bathroom" />
                  <LightCard name="Hallway" initialState={true} initialBrightness={50} />
                  <LightCard name="Office" />
                </>
              ) : null}
            </DragDropCardGrid>
          </div>
        );
      
      case "climate":
        return (
          <div className="space-y-6">
            {layoutSettings.showTitle !== false && (
              <div className="flex justify-between items-center">
                <h1 className="text-2xl font-heading font-bold">Climate</h1>
                <div className="flex items-center gap-2">
                  <HADeviceSelector
                    domain="climate"
                    section="climate"
                    onSelect={(entityId) => addEntity("climate", entityId)}
                    triggerButton={
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex items-center gap-1"
                        ref={activeSection === "climate" ? addDeviceRef : undefined}
                      >
                        <PlusCircle className="h-4 w-4" /> Add Climate Device
                      </Button>
                    }
                  />
                  <DeviceManagement />
                  <DashboardLayoutEditor section={activeSection} />
                </div>
              </div>
            )}
            
            <DashboardEditorControls
              isEditing={isEditing}
              onEditModeChange={handleEditModeChange}
              onSave={handleSaveDashboard}
              onCancel={handleCancelEdit}
              hasChanges={hasUnsavedChanges}
              cards={displayCards}
              sectionId={activeSection}
              onCardUpdate={handleCardUpdate}
              onCardDelete={handleCardDelete}
              onCardReorder={handleCardsReorder}
            />
            
            <DragDropCardGrid
              cards={displayCards}
              sectionId={activeSection}
              layout={layoutSettings}
              isEditing={isEditing}
              onCardUpdate={handleCardUpdate}
              onCardDelete={handleCardDelete}
              onCardReorder={handleCardsReorder}
            >
              {connectionState.connected && displayCards.length === 0 && sectionEntities.climate && sectionEntities.climate.length > 0 ? (
                // Legacy support - show old entity cards
                sectionEntities.climate.map(entityId => {
                  if (!entities) return null;
                  const entity = entities[entityId];
                  if (!entity) return null;
                  
                  return <ClimateCard 
                    key={entityId} 
                    name={entity.attributes.friendly_name || entityId} 
                    entityId={entityId}
                    currentTemp={entity.attributes.current_temperature || 21}
                  />;
                })
              ) : connectionState.connected && displayCards.length === 0 ? (
                <EmptyStateDeviceList 
                  section="climate"
                  entityIds={sectionEntities.climate || []}
                  onAddDevice={openDeviceSelector}
                />
              ) : !connectionState.connected ? (
                // Fall back to demo cards when not connected
                <>
                  <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
                  <ClimateCard name="Bedroom" currentTemp={22.0} targetTemp={21} />
                  <ClimateCard name="Kitchen" currentTemp={24.5} targetTemp={23} />
                  <ClimateCard name="Office" currentTemp={21.5} targetTemp={21} />
                </>
              ) : null}
            </DragDropCardGrid>
          </div>
        );

      case "security":
        return (
          <div className="space-y-6">
            {layoutSettings.showTitle !== false && (
              <div className="flex justify-between items-center">
                <h1 className="text-2xl font-heading font-bold">Security</h1>
                <div className="flex items-center gap-2">
                  <HADeviceSelector
                    domain="lock"
                    section="security"
                    onSelect={(entityId) => addEntity("security", entityId)}
                    triggerButton={
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="flex items-center gap-1"
                        ref={activeSection === "security" ? addDeviceRef : undefined}
                      >
                        <PlusCircle className="h-4 w-4" /> Add Lock
                      </Button>
                    }
                  />
                  <DeviceManagement />
                  <DashboardLayoutEditor section={activeSection} />
                </div>
              </div>
            )}
            
            <DashboardEditorControls
              isEditing={isEditing}
              onEditModeChange={handleEditModeChange}
              onSave={handleSaveDashboard}
              onCancel={handleCancelEdit}
              hasChanges={hasUnsavedChanges}
              cards={displayCards}
              sectionId={activeSection}
              onCardUpdate={handleCardUpdate}
              onCardDelete={handleCardDelete}
              onCardReorder={handleCardsReorder}
            />
            
            <DragDropCardGrid
              cards={displayCards}
              sectionId={activeSection}
              layout={layoutSettings}
              isEditing={isEditing}
              onCardUpdate={handleCardUpdate}
              onCardDelete={handleCardDelete}
              onCardReorder={handleCardsReorder}
            >
              {connectionState.connected && displayCards.length === 0 && sectionEntities.security && sectionEntities.security.length > 0 ? (
                // Legacy support - show old entity cards
                sectionEntities.security.map(entityId => {
                  if (!entities) return null;
                  const entity = entities[entityId];
                  if (!entity) return null;
                  
                  return <SecurityCard 
                    key={entityId} 
                    name={entity.attributes.friendly_name || entityId} 
                    entityId={entityId}
                  />;
                })
              ) : connectionState.connected && displayCards.length === 0 ? (
                <EmptyStateDeviceList 
                  section="security"
                  entityIds={sectionEntities.security || []}
                  onAddDevice={openDeviceSelector}
                />
              ) : !connectionState.connected ? (
                // Fall back to demo cards when not connected
                <>
                  <SecurityCard name="Front Door" />
                  <SecurityCard name="Back Door" initialStatus="unlocked" lastAction="5 minutes ago" />
                  <SecurityCard name="Garage Door" />
                  <SecurityCard name="Patio Door" />
                </>
              ) : null}
            </DragDropCardGrid>
          </div>
        );

      default:
        // This should not happen for default dashboard type, but fallback just in case
        return renderCustomDashboard();
    }
  } else {
    // Custom dashboard type
    return renderCustomDashboard();
  }
  
  // Helper function to render a custom dashboard
  function renderCustomDashboard() {
    const sectionTitle = activeMenuItem?.title || (activeSection.charAt(0).toUpperCase() + activeSection.slice(1));
    const sectionId = activeSection;
    
    // Check if we have entities for this section
    const hasCustomEntities = sectionEntities[sectionId] && sectionEntities[sectionId].length > 0;
    const customEntities = sectionEntities[sectionId] || [];
    
    return (
      <div className="space-y-6">
        {layoutSettings.showTitle !== false && (
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-heading font-bold">{sectionTitle}</h1>
            <div className="flex items-center gap-2">
              <HADeviceSelector
                section={sectionId}
                onSelect={(entityId) => addEntity(sectionId, entityId)}
                triggerButton={
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex items-center gap-1"
                    ref={activeSection === sectionId ? addDeviceRef : undefined}
                  >
                    <PlusCircle className="h-4 w-4" /> Add Device
                  </Button>
                }
              />
              <DeviceManagement />
              <DashboardLayoutEditor section={activeSection} />
            </div>
          </div>
        )}
        
        <DashboardEditorControls
          isEditing={isEditing}
          onEditModeChange={handleEditModeChange}
          onSave={handleSaveDashboard}
          onCancel={handleCancelEdit}
          hasChanges={hasUnsavedChanges}
          cards={displayCards}
          sectionId={activeSection}
          onCardUpdate={handleCardUpdate}
          onCardDelete={handleCardDelete}
          onCardReorder={handleCardsReorder}
        />
        
        <DragDropCardGrid
          cards={displayCards}
          sectionId={activeSection}
          layout={layoutSettings}
          isEditing={isEditing}
          onCardUpdate={handleCardUpdate}
          onCardDelete={handleCardDelete}
          onCardReorder={handleCardsReorder}
        >
          {displayCards.length === 0 && hasCustomEntities ? (
            // Legacy support - show old entity cards
            customEntities.map(entityId => {
              if (!entities) return null;
              const entity = entities[entityId];
              if (!entity) return null;
              
              // Render different card types based on entity domain
              if (entityId.startsWith('light.')) {
                return <LightCard key={entityId} name={entity.attributes.friendly_name || entityId} entityId={entityId} />;
              } else if (entityId.startsWith('climate.')) {
                return <ClimateCard key={entityId} name={entity.attributes.friendly_name || entityId} entityId={entityId} currentTemp={entity.attributes.current_temperature || 21} />;
              } else if (entityId.startsWith('lock.')) {
                return <SecurityCard key={entityId} name={entity.attributes.friendly_name || entityId} entityId={entityId} />;
              }
              
              return null;
            })
          ) : displayCards.length === 0 ? (
            <EmptyStateDeviceList 
              section={sectionId}
              entityIds={[]}
              onAddDevice={openDeviceSelector}
            />
          ) : null}
        </DragDropCardGrid>
      </div>
    );
  }
}