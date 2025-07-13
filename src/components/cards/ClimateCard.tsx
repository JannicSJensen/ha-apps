import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Thermometer, Snowflake, Fire, ArrowUp, ArrowDown } from "@phosphor-icons/react";

interface ClimateCardProps {
  name: string;
  currentTemp: number;
  targetTemp?: number;
  unit?: "C" | "F";
  humidity?: number;
}

export function ClimateCard({
  name,
  currentTemp,
  targetTemp = 21,
  unit = "C",
  humidity = 45
}: ClimateCardProps) {
  const [mode, setMode] = useState<string>("off");
  const [temperature, setTemperature] = useState(targetTemp);

  const increaseTemp = () => {
    setTemperature((prev) => Math.min(prev + 0.5, 30));
  };

  const decreaseTemp = () => {
    setTemperature((prev) => Math.max(prev - 0.5, 15));
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">{name}</CardTitle>
        <Thermometer className="h-4 w-4 text-accent" weight="fill" />
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold">{currentTemp}°{unit}</div>
              <div className="text-xs text-muted-foreground">Humidity: {humidity}%</div>
            </div>
            <div className="flex flex-col gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 rounded-full"
                onClick={increaseTemp}
                disabled={mode === "off"}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 rounded-full"
                onClick={decreaseTemp}
                disabled={mode === "off"}
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Mode</span>
              {mode !== "off" && <span>Set: {temperature}°{unit}</span>}
            </div>
            <ToggleGroup type="single" value={mode} onValueChange={(value) => value && setMode(value)}>
              <ToggleGroupItem value="off" aria-label="Off">
                Off
              </ToggleGroupItem>
              <ToggleGroupItem value="cool" aria-label="Cool" className="text-blue-500">
                <Snowflake className="h-4 w-4 mr-1" weight="fill" />
                Cool
              </ToggleGroupItem>
              <ToggleGroupItem value="heat" aria-label="Heat" className="text-orange-500">
                <Fire className="h-4 w-4 mr-1" weight="fill" />
                Heat
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}