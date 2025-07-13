import { useState, useEffect } from "react";
import { CardGrid } from "./cards/CardGrid";
import { LightCard } from "./cards/LightCard";
import { ClimateCard } from "./cards/ClimateCard";
import { SecurityCard } from "./cards/SecurityCard";
import { ConnectionSetup } from "./ConnectionSetup";
import { useHAConnection, useHAEntities } from "@/lib/ha-service";
import { HADeviceSelector } from "./HADeviceSelector";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "@phosphor-icons/react";
import { useKV } from '@github/spark/hooks';

interface DashboardProps {
  activeSection: string;
}

export function Dashboard({ activeSection }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const { connectionState, hasCredentials } = useHAConnection();
  const { entities } = useHAEntities();
  
  // Store entity configurations for each section
  const [sectionEntities, setSectionEntities] = useKV("section-entities", {
    overview: [],
    lights: [],
    climate: [],
    security: []
  });
  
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
      }
      
      return updated;
    });
  };

  // Render different content based on active section
  switch (activeSection) {
    case "overview":
      return (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-heading font-bold">Overview</h1>
            <HADeviceSelector
              onSelect={(entityId) => addEntity("overview", entityId)}
              triggerButton={
                <Button size="sm" variant="outline" className="flex items-center gap-1">
                  <PlusCircle className="h-4 w-4" /> Add Device
                </Button>
              }
            />
          </div>
          <CardGrid>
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
            ) : (
              // Fall back to demo cards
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
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-heading font-bold">Lights</h1>
            <HADeviceSelector
              domain="light"
              onSelect={(entityId) => addEntity("lights", entityId)}
              triggerButton={
                <Button size="sm" variant="outline" className="flex items-center gap-1">
                  <PlusCircle className="h-4 w-4" /> Add Light
                </Button>
              }
            />
          </div>
          <CardGrid>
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
            ) : (
              // Fall back to demo cards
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
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-heading font-bold">Climate</h1>
            <HADeviceSelector
              domain="climate"
              onSelect={(entityId) => addEntity("climate", entityId)}
              triggerButton={
                <Button size="sm" variant="outline" className="flex items-center gap-1">
                  <PlusCircle className="h-4 w-4" /> Add Climate Device
                </Button>
              }
            />
          </div>
          <CardGrid>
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
            ) : (
              // Fall back to demo cards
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
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-heading font-bold">Security</h1>
            <HADeviceSelector
              domain="lock"
              onSelect={(entityId) => addEntity("security", entityId)}
              triggerButton={
                <Button size="sm" variant="outline" className="flex items-center gap-1">
                  <PlusCircle className="h-4 w-4" /> Add Lock
                </Button>
              }
            />
          </div>
          <CardGrid>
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
            ) : (
              // Fall back to demo cards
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
      // For sections without specific content yet
      return (
        <div className="space-y-6">
          <h1 className="text-2xl font-heading font-bold">{activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}</h1>
          <p className="text-muted-foreground">This section is under development.</p>
        </div>
      );
  }
}