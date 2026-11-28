import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Cloud, 
  CloudRain,
  CloudLightning,
  CloudSnow,
  CloudFog, 
  Sun, 
  SunHorizon, 
  Wind,
  ArrowsClockwise,
  Thermometer,
  Drop
} from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";

interface ForecastItem {
  datetime: string;
  condition?: string;
  temperature?: number;
  templow?: number;
  precipitation?: number;
  precipitation_probability?: number;
}

interface WeatherCardProps {
  name: string;
  entityId?: string;
  showForecast?: boolean;
  maxForecasts?: number;
}

export function WeatherCard({ 
  name, 
  entityId,
  showForecast = true,
  maxForecasts = 3
}: WeatherCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [condition, setCondition] = useState<string>("clear-night");
  const [temperature, setTemperature] = useState<number | null>(null);
  const [humidity, setHumidity] = useState<number | null>(null);
  const [forecast, setForecast] = useState<ForecastItem[]>([]);

  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      if (entity.state) {
        setCondition(entity.state);
      }
      
      if (entity.attributes) {
        if (entity.attributes.temperature !== undefined) {
          setTemperature(entity.attributes.temperature);
        }
        
        if (entity.attributes.humidity !== undefined) {
          setHumidity(entity.attributes.humidity);
        }
        
        if (entity.attributes.forecast && Array.isArray(entity.attributes.forecast)) {
          setForecast(entity.attributes.forecast.slice(0, maxForecasts));
        }
      }
    } else {
      // Demo mode
      setCondition("sunny");
      setTemperature(22);
      setHumidity(45);
      
      // Create fake forecast
      const demoForecast: ForecastItem[] = [
        {
          datetime: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          condition: "sunny",
          temperature: 24,
          templow: 18,
          precipitation_probability: 0
        },
        {
          datetime: new Date(Date.now() + 172800000).toISOString().split('T')[0],
          condition: "partlycloudy",
          temperature: 22,
          templow: 17,
          precipitation_probability: 20
        },
        {
          datetime: new Date(Date.now() + 259200000).toISOString().split('T')[0],
          condition: "rainy",
          temperature: 19,
          templow: 15,
          precipitation_probability: 80
        }
      ];
      
      setForecast(demoForecast.slice(0, maxForecasts));
    }
  }, [entity, maxForecasts]);

  // Get weather icon based on condition
  const getWeatherIcon = (weatherCondition: string) => {
    if (entityLoading) {
      return <ArrowsClockwise className="h-8 w-8 animate-spin text-muted-foreground" />;
    }
    
    switch (weatherCondition) {
      case "clear-night":
        return <SunHorizon weight="fill" className="h-8 w-8 text-indigo-400" />;
      case "cloudy":
        return <Cloud weight="fill" className="h-8 w-8 text-gray-400" />;
      case "fog":
        return <CloudFog weight="fill" className="h-8 w-8 text-gray-400" />;
      case "hail":
      case "snowy":
      case "snowy-rainy":
        return <CloudSnow weight="fill" className="h-8 w-8 text-blue-200" />;
      case "lightning":
      case "lightning-rainy":
        return <CloudLightning weight="fill" className="h-8 w-8 text-amber-400" />;
      case "partlycloudy":
        return (
          <div className="relative">
            <Sun weight="fill" className="h-8 w-8 text-amber-400" />
            <Cloud weight="fill" className="h-5 w-5 text-gray-400 absolute -right-1 -bottom-1" />
          </div>
        );
      case "pouring":
      case "rainy":
        return <CloudRain weight="fill" className="h-8 w-8 text-blue-400" />;
      case "sunny":
        return <Sun weight="fill" className="h-8 w-8 text-amber-400" />;
      case "windy":
      case "windy-variant":
        return <Wind weight="fill" className="h-8 w-8 text-gray-400" />;
      default:
        return <Cloud className="h-8 w-8 text-gray-400" />;
    }
  };

  // Format weather condition for display
  const formatCondition = (weatherCondition: string) => {
    return weatherCondition
      .replace(/-/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Format date for forecast display
  const formatForecastDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { weekday: 'short' });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          {/* Current weather */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                {getWeatherIcon(condition)}
              </div>
              <div>
                <div className="text-lg font-semibold">
                  {temperature !== null ? `${temperature}°C` : "—"}
                </div>
                <Badge variant="outline">
                  {formatCondition(condition)}
                </Badge>
              </div>
            </div>
            
            {humidity !== null && (
              <div className="flex items-center">
                <Drop weight="fill" className="h-4 w-4 text-blue-500 mr-1" />
                <span className="text-sm">{humidity}%</span>
              </div>
            )}
          </div>
          
          {/* Forecast */}
          {showForecast && forecast.length > 0 && (
            <div>
              <div className="mb-2 text-sm font-medium">Forecast</div>
              <div className="grid grid-cols-3 gap-2">
                {forecast.map((day, index) => (
                  <div key={index} className="flex flex-col items-center p-2 rounded-lg bg-muted/40">
                    <div className="text-xs font-medium mb-1">{formatForecastDate(day.datetime)}</div>
                    <div className="mb-1">
                      {getWeatherIcon(day.condition || condition)}
                    </div>
                    <div className="flex gap-2 text-xs">
                      {day.temperature !== undefined && (
                        <span className="font-medium">{day.temperature}°</span>
                      )}
                      {day.templow !== undefined && (
                        <span className="text-muted-foreground">{day.templow}°</span>
                      )}
                    </div>
                    {day.precipitation_probability !== undefined && (
                      <div className="flex items-center mt-1">
                        <Drop weight="fill" className="h-3 w-3 text-blue-400 mr-0.5" />
                        <span className="text-xs">{day.precipitation_probability}%</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Additional attributes could be shown here */}
          {entity?.attributes && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {['wind_speed', 'pressure', 'wind_bearing', 'visibility'].map(attr => {
                if (entity.attributes[attr] === undefined) return null;
                
                return (
                  <div key={attr} className="text-xs">
                    <span className="text-muted-foreground capitalize">
                      {attr.replace(/_/g, ' ')}:
                    </span>{' '}
                    <span className="font-medium">{entity.attributes[attr]}</span>
                    {attr === 'wind_speed' && entity.attributes.wind_speed_unit && (
                      <span className="ml-0.5">{entity.attributes.wind_speed_unit}</span>
                    )}
                    {attr === 'pressure' && entity.attributes.pressure_unit && (
                      <span className="ml-0.5">{entity.attributes.pressure_unit}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}