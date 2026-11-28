import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkle, Lightbulb, Copy, Check } from "@phosphor-icons/react";
import { ThemeNamingUtil, deviceNamingPatterns, roomNamingPatterns, featureNamingPatterns, systemNamingPatterns } from "@/lib/themedNaming";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ThemedNamingSuggestionsProps {
  currentName: string;
  onNameSelect: (name: string) => void;
  category?: 'device' | 'room' | 'feature' | 'system';
  trigger?: React.ReactNode;
}

interface NameSuggestionCardProps {
  title: string;
  names: string[];
  onSelect: (name: string) => void;
  currentName: string;
  color: 'primary' | 'secondary' | 'accent' | 'muted';
}

function NameSuggestionCard({ title, names, onSelect, currentName, color }: NameSuggestionCardProps) {
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const colorClasses = {
    primary: "border-primary/20 bg-primary/5",
    secondary: "border-secondary/20 bg-secondary/5",
    accent: "border-accent/20 bg-accent/5",
    muted: "border-muted-foreground/20 bg-muted/10"
  };

  const handleCopy = (name: string) => {
    setCopiedName(name);
    setTimeout(() => setCopiedName(null), 1000);
    onSelect(name);
    toast.success(`Applied "${name}"`);
  };

  return (
    <div className={cn("p-4 rounded-lg border-2", colorClasses[color])}>
      <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
        <Sparkle className="h-4 w-4" />
        {title}
      </h4>
      <div className="grid gap-2">
        {names.map((name) => (
          <div
            key={name}
            className={cn(
              "flex items-center justify-between p-2 rounded-md border transition-all cursor-pointer hover:bg-background/50",
              currentName === name ? "border-primary bg-primary/10" : "border-muted-foreground/20"
            )}
            onClick={() => handleCopy(name)}
          >
            <span className={cn(
              "text-sm",
              currentName === name ? "font-medium text-primary" : "text-foreground"
            )}>
              {name}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={(e) => {
                e.stopPropagation();
                handleCopy(name);
              }}
            >
              {copiedName === name ? (
                <Check className="h-3 w-3 text-green-600" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ThemedNamingSuggestions({ 
  currentName, 
  onNameSelect, 
  category = 'device',
  trigger 
}: ThemedNamingSuggestionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [customName, setCustomName] = useState(currentName);
  const [activeTab, setActiveTab] = useState(category);

  const getDeviceSuggestions = () => {
    const suggestions: { title: string; names: string[]; color: 'primary' | 'secondary' | 'accent' | 'muted' }[] = [];
    
    // Lighting & Energy
    suggestions.push({
      title: "Lighting & Energy",
      names: [
        deviceNamingPatterns.lighting.main,
        ...deviceNamingPatterns.lighting.secondary.slice(0, 3),
        deviceNamingPatterns.energy.main,
        ...deviceNamingPatterns.energy.secondary.slice(0, 2),
        deviceNamingPatterns.switches.main
      ],
      color: 'accent'
    });

    // Climate & Environment
    suggestions.push({
      title: "Climate & Environment", 
      names: [
        deviceNamingPatterns.climate.main,
        ...deviceNamingPatterns.climate.secondary.slice(0, 2),
        deviceNamingPatterns.fans.main,
        deviceNamingPatterns.weather.main
      ],
      color: 'secondary'
    });

    // Security & Safety
    suggestions.push({
      title: "Security & Safety",
      names: [
        deviceNamingPatterns.security.main,
        ...deviceNamingPatterns.security.secondary.slice(0, 2),
        deviceNamingPatterns.locks.main,
        deviceNamingPatterns.cameras.main
      ],
      color: 'primary'
    });

    // Water & Garden
    suggestions.push({
      title: "Water & Garden",
      names: [
        deviceNamingPatterns.water.main,
        deviceNamingPatterns.garden.main,
        deviceNamingPatterns.plants.main,
        ...deviceNamingPatterns.garden.secondary.slice(0, 2)
      ],
      color: 'muted'
    });

    return suggestions;
  };

  const getRoomSuggestions = () => {
    return [
      {
        title: "Living Spaces",
        names: [
          roomNamingPatterns.livingRoom.main,
          ...roomNamingPatterns.livingRoom.variations.slice(0, 2),
          roomNamingPatterns.kitchen.main,
          ...roomNamingPatterns.kitchen.variations.slice(0, 1)
        ],
        color: 'primary' as const
      },
      {
        title: "Private Spaces",
        names: [
          roomNamingPatterns.bedroom.main,
          ...roomNamingPatterns.bedroom.variations.slice(0, 2),
          roomNamingPatterns.bathroom.main,
          roomNamingPatterns.office.main
        ],
        color: 'secondary' as const
      },
      {
        title: "Utility Spaces",
        names: [
          roomNamingPatterns.garage.main,
          ...roomNamingPatterns.garage.variations.slice(0, 2),
          "Laundry Room",
          "Storage Area"
        ],
        color: 'accent' as const
      }
    ];
  };

  const getFeatureSuggestions = () => {
    return [
      {
        title: "Smart Features",
        names: [
          featureNamingPatterns.automation.main,
          ...featureNamingPatterns.automation.variations.slice(0, 2),
          featureNamingPatterns.grouping.main,
          featureNamingPatterns.discovery.main
        ],
        color: 'primary' as const
      },
      {
        title: "Analytics & Insights",
        names: [
          featureNamingPatterns.analytics.main,
          ...featureNamingPatterns.analytics.variations.slice(0, 3)
        ],
        color: 'secondary' as const
      }
    ];
  };

  const getSystemSuggestions = () => {
    return [
      {
        title: "Core System",
        names: [
          systemNamingPatterns.overview.main,
          ...systemNamingPatterns.overview.variations.slice(0, 2),
          systemNamingPatterns.settings.main,
          systemNamingPatterns.templates.main
        ],
        color: 'muted' as const
      }
    ];
  };

  const handleCustomNameSubmit = () => {
    if (customName.trim()) {
      onNameSelect(customName.trim());
      setIsOpen(false);
      toast.success(`Applied custom name "${customName.trim()}"`);
    }
  };

  const suggestionsByCategory = {
    device: getDeviceSuggestions(),
    room: getRoomSuggestions(),
    feature: getFeatureSuggestions(),
    system: getSystemSuggestions()
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="icon" className="h-8 w-8">
            <Lightbulb className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkle className="h-5 w-5" />
            Themed Naming Suggestions
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Custom Name Input */}
          <div className="p-4 border-2 border-dashed border-muted-foreground/30 rounded-lg">
            <Label htmlFor="custom-name" className="text-sm font-medium">
              Custom Name
            </Label>
            <div className="flex gap-2 mt-2">
              <Input
                id="custom-name"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Enter your custom name..."
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCustomNameSubmit();
                  }
                }}
              />
              <Button onClick={handleCustomNameSubmit} disabled={!customName.trim()}>
                Apply
              </Button>
            </div>
          </div>

          {/* Category Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="device">Devices</TabsTrigger>
              <TabsTrigger value="room">Rooms</TabsTrigger>
              <TabsTrigger value="feature">Features</TabsTrigger>
              <TabsTrigger value="system">System</TabsTrigger>
            </TabsList>

            {Object.entries(suggestionsByCategory).map(([key, suggestions]) => (
              <TabsContent key={key} value={key} className="mt-4">
                <ScrollArea className="h-[400px]">
                  <div className="grid gap-4 md:grid-cols-2">
                    {suggestions.map((suggestion, index) => (
                      <NameSuggestionCard
                        key={index}
                        title={suggestion.title}
                        names={suggestion.names}
                        onSelect={(name) => {
                          onNameSelect(name);
                          setIsOpen(false);
                        }}
                        currentName={currentName}
                        color={suggestion.color}
                      />
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>

          {/* Current Name Badge */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Current name:</span>
            <Badge variant="outline">{currentName}</Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}