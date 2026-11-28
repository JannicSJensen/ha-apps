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
  BatteryCard,
  ButtonCard,
  CameraCard,
  ClimateCard as ClimateTemplateCard,
  CoverCard,
  FanControlsCard,
  IframeCard,
  LockCard,
  MediaPlayerCard,
  PersonCard,
  PictureEntityCard,
  SensorCard,
  SwitchCard,
  ThermostatCard,
  TriggerCard,
  UnavailableCard,
  VacuumCard,
  WeatherCard,
  WeatherForecastCard
} from "./templates";

interface EditableCardProps {
  config: CardConfig;
  sectionId: string;
  isEditing: boolean;
  onUpdate: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onDelete: (cardId: string) => void;
  onEntityChange?: (cardId: string, newEntityId: string) => void;
  onReorder?: (cardId: string, direction: 'up' | 'down') => void;
  isDragging?: boolean;
  dragHandleProps?: any; // DnD Kit drag handle props
}

export function EditableCard({
  config,
  sectionId,
  isEditing,
  onUpdate,
  onDelete,
  onEntityChange,
  onReorder,
  isDragging = false,
  dragHandleProps
}: EditableCardProps) {
  let entities = null;
  let entity = null;
  
  try {
    const { entities: haEntities } = useHAEntities();
    entities = haEntities;
    entity = entities?.[config.entityId];
  } catch (error) {
    console.error('Error getting entities in EditableCard:', error);
  }
  
  const displayName = config.customTitle || entity?.attributes?.friendly_name || config.entityId;

  const renderCard = () => {
    const commonProps = {
      name: displayName,
      entityId: config.entityId,
      ...config.customProps
    };

    // Apply custom styling based on configuration
    const cardStyle = {
      '--title-style': config.customProps?.titleStyle || 'default',
      '--card-color': config.customProps?.cardColor || 'default',
      '--icon-size': `${config.customProps?.iconSize || 20}px`,
      '--compact-mode': config.customProps?.compactMode || false
    } as React.CSSProperties;

    const cardClassName = `
      ${config.customProps?.cardColor === 'primary' ? 'bg-primary/10' : ''}
      ${config.customProps?.cardColor === 'secondary' ? 'bg-secondary/10' : ''}
      ${config.customProps?.cardColor === 'accent' ? 'bg-accent/10' : ''}
      ${config.customProps?.cardColor === 'muted' ? 'bg-muted' : ''}
      ${config.customProps?.cardColor === 'destructive' ? 'bg-destructive/10' : ''}
      ${config.customProps?.compactMode ? 'card-compact' : ''}
      ${isDragging ? 'shadow-2xl ring-2 ring-primary/20' : ''}
      transition-all duration-200
    `.trim();

    switch (config.cardType) {
      case 'light':
        return (
          <div className={cardClassName} style={cardStyle}>
            <LightCard {...commonProps} />
          </div>
        );
      case 'switch':
        return (
          <div className={cardClassName} style={cardStyle}>
            <SwitchCard {...commonProps} />
          </div>
        );
      case 'button':
        return (
          <div className={cardClassName} style={cardStyle}>
            <ButtonCard {...commonProps} />
          </div>
        );
      case 'climate':
        return (
          <div className={cardClassName} style={cardStyle}>
            <ClimateTemplateCard 
              {...commonProps} 
              currentTemp={entity?.attributes?.current_temperature || 21}
            />
          </div>
        );
      case 'thermostat':
        return (
          <div className={cardClassName} style={cardStyle}>
            <ThermostatCard 
              {...commonProps}
              currentTemp={entity?.attributes?.current_temperature || 21}
            />
          </div>
        );
      case 'fan':
        return (
          <div className={cardClassName} style={cardStyle}>
            <FanControlsCard {...commonProps} />
          </div>
        );
      case 'security':
        return (
          <div className={cardClassName} style={cardStyle}>
            <SecurityCard {...commonProps} />
          </div>
        );
      case 'alarm':
        return (
          <div className={cardClassName} style={cardStyle}>
            <AlarmCard {...commonProps} initialState="disarmed" />
          </div>
        );
      case 'camera':
        return (
          <div className={cardClassName} style={cardStyle}>
            <CameraCard {...commonProps} showControls={true} />
          </div>
        );
      case 'lock':
        return (
          <div className={cardClassName} style={cardStyle}>
            <LockCard {...commonProps} />
          </div>
        );
      case 'person':
        return (
          <div className={cardClassName} style={cardStyle}>
            <PersonCard {...commonProps} />
          </div>
        );
      case 'sensor':
        return (
          <div className={cardClassName} style={cardStyle}>
            <SensorCard 
              {...commonProps}
              icon="temperature"
              initialValue={entity?.state ? parseFloat(entity.state) : 24.5}
              unit={entity?.attributes?.unit_of_measurement || '°C'}
            />
          </div>
        );
      case 'battery':
        return (
          <div className={cardClassName} style={cardStyle}>
            <BatteryCard 
              {...commonProps}
              percentage={entity?.state ? parseInt(entity.state) : 75}
            />
          </div>
        );
      case 'weather':
        return (
          <div className={cardClassName} style={cardStyle}>
            <WeatherCard {...commonProps} />
          </div>
        );
      case 'weather_forecast':
        return (
          <div className={cardClassName} style={cardStyle}>
            <WeatherForecastCard {...commonProps} />
          </div>
        );
      case 'media':
        return (
          <div className={cardClassName} style={cardStyle}>
            <MediaPlayerCard {...commonProps} />
          </div>
        );
      case 'cover':
        return (
          <div className={cardClassName} style={cardStyle}>
            <CoverCard 
              {...commonProps}
              initialPosition={entity?.attributes?.current_position || 50}
            />
          </div>
        );
      case 'vacuum':
        return (
          <div className={cardClassName} style={cardStyle}>
            <VacuumCard {...commonProps} />
          </div>
        );
      case 'trigger':
        return (
          <div className={cardClassName} style={cardStyle}>
            <TriggerCard {...commonProps} />
          </div>
        );
      case 'iframe':
        return (
          <div className={cardClassName} style={cardStyle}>
            <IframeCard 
              {...commonProps}
              url={config.customProps?.url || 'https://www.example.com'}
            />
          </div>
        );
      case 'picture_entity':
        return (
          <div className={cardClassName} style={cardStyle}>
            <PictureEntityCard {...commonProps} />
          </div>
        );
      case 'unavailable':
        return (
          <div className={cardClassName} style={cardStyle}>
            <UnavailableCard {...commonProps} />
          </div>
        );
      default:
        return (
          <div className={cardClassName} style={cardStyle}>
            <LightCard {...commonProps} />
          </div>
        );
    }
  };

  if (isEditing) {
    return (
      <div className="relative group">
        {/* Visual indicator when editing */}
        <div className="absolute inset-0 border-2 border-dashed border-primary/30 rounded-lg z-5 pointer-events-none" />
        
        {/* Drag handle - always visible when editing */}
        <div 
          {...dragHandleProps}
          className="absolute top-2 right-2 z-20 p-1 rounded cursor-grab active:cursor-grabbing hover:bg-background/80 transition-colors bg-background/60 border border-border shadow-sm"
          title="Drag to reorder"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
        
        {/* Edit overlay */}
        <div className="absolute inset-0 bg-black/10 backdrop-blur-sm rounded-lg z-10 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute top-2 right-12 flex items-center gap-1">
            <CardEditor
              cardId={config.id}
              sectionId={sectionId}
              entityId={config.entityId}
              currentCardType={config.cardType}
              currentTitle={config.customTitle}
              onSave={onUpdate}
              onDelete={onDelete}
              onEntityChange={onEntityChange}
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