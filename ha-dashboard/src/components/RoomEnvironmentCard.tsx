import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Thermometer, Droplets, Sun, Wind, Gauge, Zap } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

interface RoomEnvironmentCardProps {
  devices: {
    [key: string]: any[];
  };
}

interface EnvironmentData {
  temperature?: number;
  humidity?: number;
  illuminance?: number;
  airQuality?: number;
  pressure?: number;
  power?: number;
  battery?: number;
}

export function RoomEnvironmentCard({ devices }: RoomEnvironmentCardProps) {
  const [environmentData, setEnvironmentData] = useState<EnvironmentData>({});

  useEffect(() => {
    const data: EnvironmentData = {};
    
    // Extract environment data from sensors
    devices.sensors?.forEach((sensor) => {
      const deviceClass = sensor.attributes?.device_class;
      const value = parseFloat(sensor.state);
      
      if (isNaN(value)) return;
      
      switch (deviceClass) {
        case "temperature":
          data.temperature = value;
          break;
        case "humidity":
          data.humidity = value;
          break;
        case "illuminance":
          data.illuminance = value;
          break;
        case "aqi":
          data.airQuality = value;
          break;
        case "pressure":
          data.pressure = value;
          break;
        case "power":
          data.power = value;
          break;
        case "battery":
          data.battery = value;
          break;
      }
    });

    // Extract temperature from climate devices
    devices.climate?.forEach((climate) => {
      if (climate.attributes?.current_temperature) {
        data.temperature = climate.attributes.current_temperature;
      }
    });

    setEnvironmentData(data);
  }, [devices]);

  const getTemperatureColor = (temp?: number) => {
    if (!temp) return "text-muted-foreground";
    if (temp < 60) return "text-blue-500";
    if (temp < 70) return "text-green-500";
    if (temp < 80) return "text-yellow-500";
    return "text-red-500";
  };

  const getHumidityColor = (humidity?: number) => {
    if (!humidity) return "text-muted-foreground";
    if (humidity < 30) return "text-yellow-500";
    if (humidity < 60) return "text-green-500";
    return "text-blue-500";
  };

  const getAirQualityColor = (aqi?: number) => {
    if (!aqi) return "text-muted-foreground";
    if (aqi < 50) return "text-green-500";
    if (aqi < 100) return "text-yellow-500";
    if (aqi < 150) return "text-orange-500";
    return "text-red-500";
  };

  const hasData = Object.values(environmentData).some(value => value !== undefined);

  if (!hasData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="h-5 w-5" />
            Environment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            No environmental sensors found
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gauge className="h-5 w-5" />
          Environment
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {environmentData.temperature !== undefined && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Thermometer className={cn("h-4 w-4", getTemperatureColor(environmentData.temperature))} />
              <span className="text-sm font-medium">Temperature</span>
            </div>
            <div className="text-right">
              <p className="font-semibold">{environmentData.temperature}°F</p>
              <p className="text-xs text-muted-foreground">
                {environmentData.temperature < 68 ? "Cool" : 
                 environmentData.temperature < 75 ? "Comfortable" : "Warm"}
              </p>
            </div>
          </div>
        )}

        {environmentData.humidity !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Droplets className={cn("h-4 w-4", getHumidityColor(environmentData.humidity))} />
                <span className="text-sm font-medium">Humidity</span>
              </div>
              <div className="text-right">
                <p className="font-semibold">{environmentData.humidity}%</p>
                <p className="text-xs text-muted-foreground">
                  {environmentData.humidity < 30 ? "Dry" : 
                   environmentData.humidity < 60 ? "Comfortable" : "Humid"}
                </p>
              </div>
            </div>
            <Progress value={environmentData.humidity} className="w-full" />
          </div>
        )}

        {environmentData.illuminance !== undefined && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">Light Level</span>
            </div>
            <div className="text-right">
              <p className="font-semibold">{Math.round(environmentData.illuminance)} lux</p>
              <p className="text-xs text-muted-foreground">
                {environmentData.illuminance < 50 ? "Dark" : 
                 environmentData.illuminance < 200 ? "Dim" : 
                 environmentData.illuminance < 500 ? "Bright" : "Very Bright"}
              </p>
            </div>
          </div>
        )}

        {environmentData.airQuality !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wind className={cn("h-4 w-4", getAirQualityColor(environmentData.airQuality))} />
                <span className="text-sm font-medium">Air Quality</span>
              </div>
              <div className="text-right">
                <p className="font-semibold">{environmentData.airQuality} AQI</p>
                <Badge variant={
                  environmentData.airQuality < 50 ? "default" : 
                  environmentData.airQuality < 100 ? "secondary" : 
                  environmentData.airQuality < 150 ? "destructive" : "destructive"
                }>
                  {environmentData.airQuality < 50 ? "Good" : 
                   environmentData.airQuality < 100 ? "Moderate" : 
                   environmentData.airQuality < 150 ? "Unhealthy" : "Hazardous"}
                </Badge>
              </div>
            </div>
            <Progress 
              value={Math.min(environmentData.airQuality / 3, 100)} 
              className="w-full"
            />
          </div>
        )}

        {environmentData.pressure !== undefined && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Pressure</span>
            </div>
            <div className="text-right">
              <p className="font-semibold">{environmentData.pressure} hPa</p>
              <p className="text-xs text-muted-foreground">
                {environmentData.pressure < 1013 ? "Low" : 
                 environmentData.pressure < 1020 ? "Normal" : "High"}
              </p>
            </div>
          </div>
        )}

        {environmentData.power !== undefined && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Power Usage</span>
            </div>
            <div className="text-right">
              <p className="font-semibold">{environmentData.power}W</p>
              <p className="text-xs text-muted-foreground">
                {environmentData.power < 100 ? "Low" : 
                 environmentData.power < 500 ? "Medium" : "High"}
              </p>
            </div>
          </div>
        )}

        {Object.keys(environmentData).length > 1 && (
          <div className="pt-2 border-t">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Last updated</span>
              <span>{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}