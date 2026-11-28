import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sun, Cloud, CloudRain, CloudSnow, Wind, Eye } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";

interface WeatherForecastCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  showForecast?: boolean;
  forecastDays?: number;
}

interface ForecastDay {
  date: string;
  temperature: number;
  temperatureHigh: number;
  temperatureLow: number;
  condition: string;
  precipitation: number;
  humidity: number;
  windSpeed: number;
}

export function WeatherForecastCard({ 
  name, 
  entityId, 
  showControls = true,
  showForecast = true,
  forecastDays = 5
}: WeatherForecastCardProps) {
  const { entity, loading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };

  // Get current state from entity or use demo values
  const currentTemp = entity?.attributes?.temperature || 22;
  const condition = entity?.state || "sunny";
  const humidity = entity?.attributes?.humidity || 65;
  const windSpeed = entity?.attributes?.wind_speed || 12;
  const pressure = entity?.attributes?.pressure || 1013;
  const visibility = entity?.attributes?.visibility || 10;
  const isUnavailable = entity?.state === "unavailable";

  // Demo forecast data (in real implementation, this would come from the entity attributes)
  const forecast: ForecastDay[] = [
    {
      date: "Today",
      temperature: currentTemp,
      temperatureHigh: currentTemp + 3,
      temperatureLow: currentTemp - 5,
      condition: condition,
      precipitation: 10,
      humidity: humidity,
      windSpeed: windSpeed
    },
    {
      date: "Tomorrow",
      temperature: currentTemp + 2,
      temperatureHigh: currentTemp + 5,
      temperatureLow: currentTemp - 3,
      condition: "cloudy",
      precipitation: 20,
      humidity: 70,
      windSpeed: 15
    },
    {
      date: "Wed",
      temperature: currentTemp - 1,
      temperatureHigh: currentTemp + 2,
      temperatureLow: currentTemp - 6,
      condition: "rainy",
      precipitation: 80,
      humidity: 85,
      windSpeed: 18
    },
    {
      date: "Thu",
      temperature: currentTemp + 1,
      temperatureHigh: currentTemp + 4,
      temperatureLow: currentTemp - 4,
      condition: "partly-cloudy",
      precipitation: 30,
      humidity: 60,
      windSpeed: 10
    },
    {
      date: "Fri",
      temperature: currentTemp + 3,
      temperatureHigh: currentTemp + 6,
      temperatureLow: currentTemp - 2,
      condition: "sunny",
      precipitation: 5,
      humidity: 55,
      windSpeed: 8
    }
  ].slice(0, forecastDays);

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "sunny":
      case "clear":
        return <Sun className="h-8 w-8 text-yellow-500" />;
      case "cloudy":
      case "overcast":
        return <Cloud className="h-8 w-8 text-gray-500" />;
      case "rainy":
      case "rain":
        return <CloudRain className="h-8 w-8 text-blue-500" />;
      case "snowy":
      case "snow":
        return <CloudSnow className="h-8 w-8 text-blue-300" />;
      case "windy":
        return <Wind className="h-8 w-8 text-gray-600" />;
      case "partly-cloudy":
      case "partlycloudy":
        return <Cloud className="h-8 w-8 text-gray-400" />;
      default:
        return <Sun className="h-8 w-8 text-yellow-500" />;
    }
  };

  const getSmallWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "sunny":
      case "clear":
        return <Sun className="h-4 w-4 text-yellow-500" />;
      case "cloudy":
      case "overcast":
        return <Cloud className="h-4 w-4 text-gray-500" />;
      case "rainy":
      case "rain":
        return <CloudRain className="h-4 w-4 text-blue-500" />;
      case "snowy":
      case "snow":
        return <CloudSnow className="h-4 w-4 text-blue-300" />;
      case "windy":
        return <Wind className="h-4 w-4 text-gray-600" />;
      case "partly-cloudy":
      case "partlycloudy":
        return <Cloud className="h-4 w-4 text-gray-400" />;
      default:
        return <Sun className="h-4 w-4 text-yellow-500" />;
    }
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-1">
          <Badge variant="outline" className="text-xs">
            {Math.round(currentTemp)}°C
          </Badge>
          {getWeatherIcon(condition)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <Cloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Weather data unavailable</p>
          </div>
        ) : (
          <>
            {/* Current Weather */}
            <div className="text-center space-y-2">
              <div className="flex justify-center">
                {getWeatherIcon(condition)}
              </div>
              <div className="text-2xl font-bold">
                {Math.round(currentTemp)}°C
              </div>
              <div className="text-sm text-muted-foreground capitalize">
                {condition.replace("-", " ")}
              </div>
            </div>

            {/* Current Conditions */}
            <div className="grid grid-cols-2 gap-4 py-2">
              <div className="text-center">
                <div className="text-xs text-muted-foreground">Humidity</div>
                <div className="font-semibold">{humidity}%</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-muted-foreground">Wind</div>
                <div className="font-semibold">{windSpeed} km/h</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-muted-foreground">Pressure</div>
                <div className="font-semibold">{pressure} hPa</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-muted-foreground">Visibility</div>
                <div className="font-semibold">{visibility} km</div>
              </div>
            </div>

            {/* Forecast */}
            {showForecast && (
              <div className="space-y-3 pt-2 border-t">
                <div className="text-sm font-medium">Forecast</div>
                <div className="space-y-2">
                  {forecast.map((day, index) => (
                    <div key={index} className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2 flex-1">
                        {getSmallWeatherIcon(day.condition)}
                        <span className="text-sm font-medium min-w-16">
                          {day.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="text-blue-500">
                          {day.precipitation}%
                        </div>
                        <div className="text-muted-foreground">
                          {Math.round(day.temperatureLow)}°
                        </div>
                        <div className="font-semibold min-w-8 text-right">
                          {Math.round(day.temperatureHigh)}°
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Controls */}
            {showControls && (
              <div className="pt-2 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    // In real implementation, this would refresh weather data
                    window.location.reload();
                  }}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Detailed Forecast
                </Button>
              </div>
            )}

            {/* Data Source */}
            <div className="pt-2">
              <div className="text-xs text-muted-foreground text-center">
                {entityId ? "Weather data from Home Assistant" : "Demo weather data"}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}