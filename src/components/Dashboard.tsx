import { useState, useEffect } from "react";
import { CardGrid } from "./cards/CardGrid";
import { LightCard } from "./cards/LightCard";
import { ClimateCard } from "./cards/ClimateCard";
import { SecurityCard } from "./cards/SecurityCard";

interface DashboardProps {
  activeSection: string;
}

export function Dashboard({ activeSection }: DashboardProps) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data for the section
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [activeSection]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Render different content based on active section
  switch (activeSection) {
    case "overview":
      return (
        <div className="space-y-6">
          <h1 className="text-2xl font-heading font-bold">Overview</h1>
          <CardGrid>
            <LightCard name="Living Room Lights" initialState={true} initialBrightness={75} />
            <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
            <SecurityCard name="Front Door" />
            <LightCard name="Kitchen Lights" initialBrightness={100} />
          </CardGrid>
        </div>
      );
    
    case "lights":
      return (
        <div className="space-y-6">
          <h1 className="text-2xl font-heading font-bold">Lights</h1>
          <CardGrid>
            <LightCard name="Living Room" initialState={true} initialBrightness={75} />
            <LightCard name="Kitchen" initialBrightness={100} />
            <LightCard name="Bedroom" />
            <LightCard name="Bathroom" />
            <LightCard name="Hallway" initialState={true} initialBrightness={50} />
            <LightCard name="Office" />
          </CardGrid>
        </div>
      );
    
    case "climate":
      return (
        <div className="space-y-6">
          <h1 className="text-2xl font-heading font-bold">Climate</h1>
          <CardGrid>
            <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
            <ClimateCard name="Bedroom" currentTemp={22.0} targetTemp={21} />
            <ClimateCard name="Kitchen" currentTemp={24.5} targetTemp={23} />
            <ClimateCard name="Office" currentTemp={21.5} targetTemp={21} />
          </CardGrid>
        </div>
      );

    case "security":
      return (
        <div className="space-y-6">
          <h1 className="text-2xl font-heading font-bold">Security</h1>
          <CardGrid>
            <SecurityCard name="Front Door" />
            <SecurityCard name="Back Door" initialStatus="unlocked" lastAction="5 minutes ago" />
            <SecurityCard name="Garage Door" />
            <SecurityCard name="Patio Door" />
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