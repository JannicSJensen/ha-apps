import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Thermometer, 
  Drop, 
  Lightning, 
  Sun, 
  ArrowsClockwise, 
  Wind, 
  Gauge,
  PushPin 
} from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";

interface SensorCardProps {
  name: string;
  entityId?: string;
  icon?: "temperature" | "humidity" | "power" | "light" | "wind" | "pressure" | "custom";
  customIcon?: React.ReactNode;
  unit?: string;
  initialValue?: string | number;
  precision?: number;
  showHistory?: boolean;
}

export function SensorCard({ 
  name, 
  entityId, 
  icon = "temperature", 
  customIcon, 
  unit,
  initialValue = "Unknown", 
  precision = 1,
  showHistory = false
}: SensorCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [value, setValue] = useState<string | number>(initialValue);
  const [history, setHistory] = useState<(number | null)[]>([]);
  
  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      let entityValue: string | number = entity.state;
      
      // Try to convert to number if possible
      if (!isNaN(Number(entityValue))) {
        entityValue = Number(entityValue);
        
        // Apply precision if it's a number
        if (typeof entityValue === 'number') {
          entityValue = entityValue.toFixed(precision);
        }
        
        // Update history if showing history
        if (showHistory && typeof entityValue === 'number') {
          setHistory(prev => {
            const newHistory = [...prev, entityValue as number];
            // Keep only last 24 points
            return newHistory.slice(-24);
          });
        }
      }
      
      setValue(entityValue);
      
      // Use unit from entity if not provided
      if (entity.attributes.unit_of_measurement && !unit) {
        unit = entity.attributes.unit_of_measurement;
      }
    }
  }, [entity, precision, unit]);

  // Helper to get icon based on sensor type
  const getSensorIcon = () => {
    if (customIcon) {
      return customIcon;
    }
    
    if (entityLoading) {
      return <ArrowsClockwise className="h-5 w-5 animate-spin" />;
    }
    
    switch (icon) {
      case "temperature":
        return <Thermometer weight="fill" className="h-5 w-5 text-amber-500" />;
      case "humidity":
        return <Drop weight="fill" className="h-5 w-5 text-blue-500" />;
      case "power":
        return <Lightning weight="fill" className="h-5 w-5 text-yellow-500" />;
      case "light":
        return <Sun weight="fill" className="h-5 w-5 text-amber-400" />;
      case "wind":
        return <Wind weight="fill" className="h-5 w-5 text-sky-400" />;
      case "pressure":
        return <Gauge weight="fill" className="h-5 w-5 text-purple-500" />;
      default:
        return <PushPin className="h-5 w-5 text-muted-foreground" />;
    }
  };

  // Helper to get icon color based on value (could be expanded based on sensor type)
  const getValueColor = () => {
    // Basic example - can be expanded with more logic
    if (icon === 'temperature') {
      const numValue = Number(value);
      if (!isNaN(numValue)) {
        if (numValue > 30) return 'text-red-500';
        if (numValue > 25) return 'text-amber-500';
        if (numValue < 10) return 'text-blue-500';
      }
    }
    
    return 'text-foreground';
  };

  // Render a simple sparkline for history
  const renderSparkline = () => {
    if (!showHistory || history.length < 2) return null;
    
    const values = history.filter((val): val is number => val !== null);
    
    if (values.length < 2) return null;
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1; // Prevent division by zero
    
    const height = 30;
    const width = 100;
    const points = values.map((val, i) => {
      const x = (i / (values.length - 1)) * width;
      // Invert y coordinate since SVG y grows downward
      const y = height - ((val - min) / range) * height;
      return `${x},${y}`;
    }).join(' ');
    
    return (
      <div className="mt-2">
        <svg width="100%" height={height} preserveAspectRatio="none" viewBox={`0 0 ${width} ${height}`}>
          <polyline
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-primary/70"
          />
        </svg>
      </div>
    );
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center">
          {getSensorIcon()}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col">
          <div className="flex items-baseline">
            <span className={`text-2xl font-bold ${getValueColor()}`}>
              {value}
            </span>
            {unit && <span className="text-sm ml-1 text-muted-foreground">{unit}</span>}
          </div>
          
          {/* If entity has additional attributes, show them */}
          {entity?.attributes && (
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
              {Object.entries(entity.attributes).map(([key, attrValue]) => {
                // Skip certain attributes that are not useful to display
                if (['friendly_name', 'icon', 'unit_of_measurement', 'device_class', 'state_class'].includes(key)) {
                  return null;
                }
                
                // For arrays and objects, just show that they exist rather than the values
                let displayValue = attrValue;
                if (Array.isArray(attrValue)) {
                  displayValue = `[${attrValue.length} items]`;
                } else if (typeof attrValue === 'object' && attrValue !== null) {
                  displayValue = '{object}';
                }
                
                return (
                  <div key={key} className="text-xs">
                    <span className="text-muted-foreground capitalize">
                      {key.replace(/_/g, ' ')}:
                    </span>{' '}
                    <span className="font-medium">{String(displayValue)}</span>
                  </div>
                );
              }).filter(Boolean).slice(0, 6)} {/* Limit to 6 attributes */}
            </div>
          )}
          
          {/* Show history sparkline if enabled */}
          {renderSparkline()}
        </div>
      </CardContent>
    </Card>
  );
}