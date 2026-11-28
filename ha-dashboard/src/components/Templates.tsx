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
  WeatherCard,
  ThermostatCard,
  BatteryCard,
  ButtonCard,
  FanControlsCard,
  LockCard,
  PersonCard,
  SwitchCard,
  TriggerCard,
  UnavailableCard,
  WeatherForecastCard,
  IframeCard,
  PictureEntityCard
} from "./templates";

// Component categories
const categories = [
  { id: "all", name: "All Templates" },
  { id: "lights", name: "Lights & Switches" },
  { id: "climate", name: "Climate & Comfort" },
  { id: "security", name: "Security & Access" },
  { id: "sensors", name: "Sensors & Monitoring" },
  { id: "media", name: "Media & Display" },
  { id: "controls", name: "Controls & Automation" },
  { id: "others", name: "Others" }
];

export function Templates() {
  const [activeTab, setActiveTab] = useState("all");

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-heading font-bold">Component Templates</h1>
        <p className="text-sm text-muted-foreground">
          Complete set of Home Assistant components based on HAKIT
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
              <CardTitle>Light & Switch Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <LightCard name="Living Room Light" initialState={true} initialBrightness={70} />
                <LightCard name="Bedroom Light" />
                <SwitchCard name="Garden Lights" />
                <SwitchCard name="Kitchen Outlet" showPowerInfo={true} />
                <ButtonCard name="Doorbell" buttonText="Ring" buttonIcon="play" />
                <ButtonCard name="Panic Button" buttonText="Emergency" buttonIcon="stop" />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="climate" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Climate & Comfort Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
                <ThermostatCard name="Main Thermostat" showControls={true} />
                <FanControlsCard name="Ceiling Fan" showSpeed={true} showDirection={true} />
                <SensorCard name="Temperature Sensor" icon="temperature" initialValue={24.5} unit="°C" />
                <SensorCard name="Humidity Sensor" icon="humidity" initialValue={45} unit="%" />
                <WeatherCard name="Weather" />
                <WeatherForecastCard name="5-Day Forecast" showForecast={true} forecastDays={5} />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Security & Access Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <AlarmCard name="Home Alarm" initialState="disarmed" />
                <SecurityCard name="Front Door" />
                <LockCard name="Front Door Lock" requireCode={true} />
                <LockCard name="Back Door Lock" showControls={true} />
                <CameraCard name="Front Door Camera" showControls={true} />
                <CameraCard name="Garage Camera" aspectRatio={4/3} />
                <PersonCard name="John Smith" showLocation={true} avatarUrl="/api/placeholder/64/64" />
                <PersonCard name="Jane Doe" showLocation={true} />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sensors" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Sensor & Monitoring Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <SensorCard name="Temperature" icon="temperature" initialValue={24.5} unit="°C" />
                <SensorCard name="Humidity" icon="humidity" initialValue={45} unit="%" />
                <SensorCard name="Power Usage" icon="power" initialValue={320} unit="W" />
                <SensorCard name="Light Level" icon="light" initialValue={380} unit="lx" />
                <SensorCard name="Wind Speed" icon="wind" initialValue={12.3} unit="km/h" />
                <SensorCard name="Air Pressure" icon="pressure" initialValue={1013} unit="hPa" />
                <BatteryCard name="Smoke Detector" warningLevel={30} criticalLevel={15} />
                <BatteryCard name="Door Sensor" showControls={true} />
                <UnavailableCard name="Offline Sensor" reason="Device is currently offline" />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="media" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Media & Display Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <MediaPlayerCard name="Living Room TV" />
                <MediaPlayerCard name="Bedroom Speaker" />
                <PictureEntityCard name="Family Photo" aspectRatio={4/3} />
                <PictureEntityCard name="Security Snapshot" showControls={true} />
                <IframeCard 
                  name="Security Dashboard" 
                  url="https://via.placeholder.com/800x600?text=Security+Dashboard" 
                  allowFullscreen={true} 
                />
                <IframeCard 
                  name="Weather Map" 
                  url="https://via.placeholder.com/800x600?text=Weather+Map" 
                  aspectRatio={16/9} 
                />
              </CardGrid>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="controls" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Controls & Automation Components</CardTitle>
            </CardHeader>
            <CardContent>
              <CardGrid>
                <TriggerCard name="Good Morning" triggerText="Activate" description="Run morning routine" />
                <TriggerCard name="Goodnight Scene" triggerText="Activate" triggerIcon="pause" />
                <TriggerCard name="Vacation Mode" triggerText="Enable" triggerIcon="play" />
                <ButtonCard name="Garage Door" buttonText="Toggle" buttonIcon="square" />
                <CoverCard name="Living Room Blinds" initialPosition={50} />
                <CoverCard name="Bedroom Curtains" initialPosition={0} />
                <VacuumCard name="Robot Vacuum" />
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
                <UnavailableCard 
                  name="Disconnected Device" 
                  reason="Network connection lost" 
                  lastSeen="2024-01-15T10:30:00Z" 
                />
                <UnavailableCard 
                  name="Low Battery Device" 
                  reason="Device battery critically low" 
                />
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
              <LockCard name="Smart Lock" requireCode={true} />
              <CameraCard name="Front Door Camera" showControls={true} />
              <PersonCard name="John Smith" showLocation={true} />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Climate & Weather</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <ClimateCard name="Living Room" currentTemp={23.5} targetTemp={22} />
              <ThermostatCard name="Main Thermostat" showControls={true} />
              <FanControlsCard name="Ceiling Fan" showSpeed={true} />
              <WeatherCard name="Current Weather" />
              <WeatherForecastCard name="5-Day Forecast" showForecast={true} />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lighting & Switches</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <LightCard name="Living Room Light" initialState={true} initialBrightness={70} />
              <LightCard name="Bedroom Light" />
              <SwitchCard name="Garden Lights" />
              <SwitchCard name="Kitchen Outlet" showPowerInfo={true} />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sensors & Monitoring</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <SensorCard name="Temperature" icon="temperature" initialValue={24.5} unit="°C" />
              <SensorCard name="Humidity" icon="humidity" initialValue={45} unit="%" />
              <SensorCard name="Power Usage" icon="power" initialValue={320} unit="W" />
              <BatteryCard name="Smoke Detector" warningLevel={30} criticalLevel={15} />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Controls & Automation</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <ButtonCard name="Doorbell" buttonText="Ring" buttonIcon="play" />
              <TriggerCard name="Good Morning" triggerText="Activate" description="Run morning routine" />
              <CoverCard name="Living Room Blinds" initialPosition={50} />
              <VacuumCard name="Robot Vacuum" />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Media & Display</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <MediaPlayerCard name="Living Room TV" />
              <PictureEntityCard name="Family Photo" aspectRatio={4/3} />
              <IframeCard 
                name="Security Dashboard" 
                url="https://via.placeholder.com/800x600?text=Security+Dashboard" 
                allowFullscreen={true} 
              />
            </CardGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <CardGrid>
              <UnavailableCard 
                name="Disconnected Device" 
                reason="Network connection lost" 
                lastSeen="2024-01-15T10:30:00Z" 
              />
            </CardGrid>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}