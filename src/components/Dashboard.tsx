import { useState, useEffect, useRef } from "react";
import { CardGrid } from "./cards/CardGrid";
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
import { defaultLayoutSettings } from "@/lib/types";

interface DashboardProps {
  activeSection: string;
}

export function Dashboard({ activeSection }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const { connectionState, hasCredentials } = useHAConnection();
  const { entities } = useHAEntities();
  const addDeviceRef = useRef<HTMLButtonElement>(null);
  
  // Load menu items for section validation
  const [navItems] = useKV<NavItem[]>("menu-items", []);
  const activeMenuItem = navItems.find(item => item.id === activeSection);
  const dashboardType = activeMenuItem?.dashboardType || 'default';
  
  // Get the layout settings from the active menu item or use default
  const layoutSettings = activeMenuItem?.layoutSettings || defaultLayoutSettings;
  
  // Store entity configurations for each section
  const [sectionEntities, setSectionEntities] = useKV("section-entities", {
    overview: [],
    lights: [],
    climate: [],
    security: []
  });
  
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
  };

  // Special cases for built-in sections or specific dashboard types
  if (activeSection === "settings") {
    return <Settings />;
  } else if (activeSection === "templates") {
    return <Templates />;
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
                  {/* Default sections can still have layout settings modified */}
                  <DashboardLayoutEditor section={activeSection} />
                </div>
              </div>
            )}
            <CardGrid layout={layoutSettings}>
              {/* If we have real entities, display them */}
              {connectionState.connected && sectionEntities.overview && sectionEntities.overview.length > 0 ? (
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
              ) : connectionState.connected ? (
                <EmptyStateDeviceList 
                  section="overview"
                  entityIds={sectionEntities.overview || []}
                  onAddDevice={openDeviceSelector}
                />
              ) : (
                // Fall back to demo cards when not connected
                <>
                  <LightCard name="Living Room Lights" initialState={true} initialBrightness={75} />
                  <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
                  <SecurityCard name="Front Door" />
                  <LightCard name="Kitchen Lights" initialBrightness={100} />
                </>
              )}
            </CardGrid>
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
            <CardGrid layout={layoutSettings}>
              {connectionState.connected && sectionEntities.lights && sectionEntities.lights.length > 0 ? (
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
              ) : connectionState.connected ? (
                <EmptyStateDeviceList 
                  section="lights"
                  entityIds={sectionEntities.lights || []}
                  onAddDevice={openDeviceSelector}
                />
              ) : (
                // Fall back to demo cards when not connected
                <>
                  <LightCard name="Living Room" initialState={true} initialBrightness={75} />
                  <LightCard name="Kitchen" initialBrightness={100} />
                  <LightCard name="Bedroom" />
                  <LightCard name="Bathroom" />
                  <LightCard name="Hallway" initialState={true} initialBrightness={50} />
                  <LightCard name="Office" />
                </>
              )}
            </CardGrid>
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
            <CardGrid layout={layoutSettings}>
              {connectionState.connected && sectionEntities.climate && sectionEntities.climate.length > 0 ? (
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
              ) : connectionState.connected ? (
                <EmptyStateDeviceList 
                  section="climate"
                  entityIds={sectionEntities.climate || []}
                  onAddDevice={openDeviceSelector}
                />
              ) : (
                // Fall back to demo cards when not connected
                <>
                  <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
                  <ClimateCard name="Bedroom" currentTemp={22.0} targetTemp={21} />
                  <ClimateCard name="Kitchen" currentTemp={24.5} targetTemp={23} />
                  <ClimateCard name="Office" currentTemp={21.5} targetTemp={21} />
                </>
              )}
            </CardGrid>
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
            <CardGrid layout={layoutSettings}>
              {connectionState.connected && sectionEntities.security && sectionEntities.security.length > 0 ? (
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
              ) : connectionState.connected ? (
                <EmptyStateDeviceList 
                  section="security"
                  entityIds={sectionEntities.security || []}
                  onAddDevice={openDeviceSelector}
                />
              ) : (
                // Fall back to demo cards when not connected
                <>
                  <SecurityCard name="Front Door" />
                  <SecurityCard name="Back Door" initialStatus="unlocked" lastAction="5 minutes ago" />
                  <SecurityCard name="Garage Door" />
                  <SecurityCard name="Patio Door" />
                </>
              )}
            </CardGrid>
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
        
        <CardGrid layout={layoutSettings}>
          {hasCustomEntities ? (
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
          ) : (
            <EmptyStateDeviceList 
              section={sectionId}
              entityIds={[]}
              onAddDevice={openDeviceSelector}
            />
          )}
        </CardGrid>
      </div>
    );
  }
}