import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CardGrid } from "./cards/CardGrid";
import { ScrollArea } from "@/components/ui/scroll-area";

// Import all templates
import {
  AlarmCard,
  CameraCard,
  ClimateCard,
  CoverCard,
  LightCard,
  MediaPlayerCard,
  SecurityCard,
  SensorCard,
  VacuumCard,
  WeatherCard
} from "./templates";

// Component categories
const categories = [
  { id: "all", name: "All Templates" },
  { id: "lights", name: "Lights" },
  { id: "climate", name: "Climate & Comfort" },
  { id: "security", name: "Security" },
  { id: "sensors", name: "Sensors" },
  { id: "media", name: "Media" },
  { id: "others", name: "Others" }
];

export function Templates() {
  const [activeTab, setActiveTab] = useState("all");

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-heading font-bold">Component Templates</h1>
        <p className="text-sm text-muted-foreground">
          Sample components based on ha-component-kit
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4 w-full overflow-auto">
          {categories.map(category => (
            <TabsTrigger key={category.id} value={category.id}>
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="mt-0">
          <AllTemplates />
        </TabsContent>
        
        <TabsContent value="lights" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Light Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <LightCard name="Living Room Light" initialState={true} initialBrightness={70} />
                <LightCard name="Bedroom Light" />
                <LightCard name="Kitchen Light" initialState={true} initialBrightness={100} />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="climate" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Climate Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
                <ClimateCard name="Bedroom" currentTemp={21} targetTemp={21} />
                <SensorCard name="Temperature Sensor" icon="temperature" initialValue={24.5} unit="°C" />
                <SensorCard name="Humidity Sensor" icon="humidity" initialValue={45} unit="%" />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Security Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <AlarmCard name="Home Alarm" initialState="disarmed" />
                <SecurityCard name="Front Door" />
                <SecurityCard name="Back Door" initialStatus="unlocked" lastAction="5 minutes ago" />
                <CameraCard name="Front Door Camera" showControls={true} />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sensors" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Sensor Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <SensorCard name="Temperature" icon="temperature" initialValue={24.5} unit="°C" />
                <SensorCard name="Humidity" icon="humidity" initialValue={45} unit="%" />
                <SensorCard name="Power Usage" icon="power" initialValue={320} unit="W" />
                <SensorCard name="Light Level" icon="light" initialValue={380} unit="lx" />
                <SensorCard name="Wind Speed" icon="wind" initialValue={12.3} unit="km/h" />
                <SensorCard name="Air Pressure" icon="pressure" initialValue={1013} unit="hPa" />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="media" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Media Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <MediaPlayerCard name="Living Room TV" />
                <MediaPlayerCard name="Bedroom Speaker" />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="others" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Other Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <CoverCard name="Living Room Blinds" initialPosition={50} />
                <CoverCard name="Bedroom Curtains" initialPosition={0} />
                <VacuumCard name="Robot Vacuum" />
                <WeatherCard name="Weather" />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Component that shows all templates for the "All" tab
function AllTemplates() {
  return (
    <ScrollArea className="h-[calc(100vh-220px)] pr-4">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Alarm & Security</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <AlarmCard name="Home Alarm" initialState="disarmed" />
              <SecurityCard name="Front Door" />
              <CameraCard name="Front Door Camera" showControls={true} />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Climate & Comfort</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
              <ClimateCard name="Bedroom" currentTemp={21} targetTemp={21} />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lighting</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <LightCard name="Living Room Light" initialState={true} initialBrightness={70} />
              <LightCard name="Bedroom Light" />
              <LightCard name="Kitchen Light" initialState={true} initialBrightness={100} />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sensors</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <SensorCard name="Temperature" icon="temperature" initialValue={24.5} unit="°C" />
              <SensorCard name="Humidity" icon="humidity" initialValue={45} unit="%" />
              <SensorCard name="Power Usage" icon="power" initialValue={320} unit="W" />
              <SensorCard name="Light Level" icon="light" initialValue={380} unit="lx" />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Media</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <MediaPlayerCard name="Living Room TV" />
              <MediaPlayerCard name="Bedroom Speaker" />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Window Coverings</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <CoverCard name="Living Room Blinds" initialPosition={50} />
              <CoverCard name="Bedroom Curtains" initialPosition={0} />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weather & Environment</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <WeatherCard name="Weather" />
              <VacuumCard name="Robot Vacuum" />
            </CardGrid>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}