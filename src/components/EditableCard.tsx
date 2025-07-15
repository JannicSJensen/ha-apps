import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pencil, GripVertical } from "@phosphor-icons/react";
import { CardEditor } from "./CardEditor";
import { CardConfig } from "@/lib/types";
import { useHAEntities } from "@/lib/ha-service";

// Import all card templates
import { LightCard } from "./cards/LightCard";
import { ClimateCard } from "./cards/ClimateCard";
import { SecurityCard } from "./cards/SecurityCard";
import {
  AlarmCard,
  CameraCard,
  ClimateCard as ClimateTemplateCard,
  CoverCard,
  MediaPlayerCard,
  SensorCard,
  VacuumCard,
  WeatherCard
} from "./templates";

interface EditableCardProps {
  config: CardConfig;
  sectionId: string;
  isEditing: boolean;
  onUpdate: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onDelete: (cardId: string) => void;
  onReorder?: (cardId: string, direction: 'up' | 'down') => void;
}

export function EditableCard({
  config,
  sectionId,
  isEditing,
  onUpdate,
  onDelete,
  onReorder
}: EditableCardProps) {
  const { entities } = useHAEntities();
  const entity = entities?.[config.entityId];
  const displayName = config.customTitle || entity?.attributes?.friendly_name || config.entityId;

  const renderCard = () => {
    const commonProps = {
      name: displayName,
      entityId: config.entityId,
      ...config.customProps
    };

    switch (config.cardType) {
      case 'light':
        return <LightCard {...commonProps} />;
      case 'climate':
        return (
          <ClimateTemplateCard 
            {...commonProps} 
            currentTemp={entity?.attributes?.current_temperature || 21}
          />
        );
      case 'security':
        return <SecurityCard {...commonProps} />;
      case 'sensor':
        return (
          <SensorCard 
            {...commonProps}
            icon="temperature"
            initialValue={entity?.state ? parseFloat(entity.state) : 24.5}
            unit={entity?.attributes?.unit_of_measurement || '°C'}
          />
        );
      case 'media':
        return <MediaPlayerCard {...commonProps} />;
      case 'camera':
        return <CameraCard {...commonProps} showControls={true} />;
      case 'alarm':
        return <AlarmCard {...commonProps} initialState="disarmed" />;
      case 'cover':
        return (
          <CoverCard 
            {...commonProps}
            initialPosition={entity?.attributes?.current_position || 50}
          />
        );
      case 'vacuum':
        return <VacuumCard {...commonProps} />;
      case 'weather':
        return <WeatherCard {...commonProps} />;
      default:
        return <LightCard {...commonProps} />;
    }
  };

  if (isEditing) {
    return (
      <div className="relative group">
        {/* Edit overlay */}
        <div className="absolute inset-0 bg-black/10 backdrop-blur-sm rounded-lg z-10 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute top-2 right-2 flex items-center gap-1">
            {onReorder && (
              <div className="flex flex-col">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 bg-background/80 hover:bg-background"
                  onClick={() => onReorder(config.id, 'up')}
                >
                  <GripVertical className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 bg-background/80 hover:bg-background"
                  onClick={() => onReorder(config.id, 'down')}
                >
                  <GripVertical className="h-3 w-3 rotate-180" />
                </Button>
              </div>
            )}
            <CardEditor
              cardId={config.id}
              sectionId={sectionId}
              entityId={config.entityId}
              currentCardType={config.cardType}
              currentTitle={config.customTitle}
              onSave={onUpdate}
              onDelete={onDelete}
              triggerButton={
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 bg-background/80 hover:bg-background"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              }
            />
          </div>
        </div>
        
        {/* Card content */}
        <div className="relative">
          {renderCard()}
        </div>
      </div>
    );
  }

  return renderCard();
}