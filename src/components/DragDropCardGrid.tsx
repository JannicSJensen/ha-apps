import { ReactNode, useState, useRef, DragEvent } from "react";
import { CardConfig, LayoutSettings } from "@/lib/types";
import { EditableCard } from "./EditableCard";
import { Button } from "@/components/ui/button";
import { DotsThreeVertical } from "@phosphor-icons/react";

interface DragDropCardGridProps {
  cards: CardConfig[];
  sectionId: string;
  layout: LayoutSettings;
  isEditing: boolean;
  onCardUpdate: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onCardDelete: (cardId: string) => void;
  onCardReorder: (cards: CardConfig[]) => void;
  children?: ReactNode;
}

interface DraggableCardProps {
  config: CardConfig;
  index: number;
  sectionId: string;
  isEditing: boolean;
  onCardUpdate: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onCardDelete: (cardId: string) => void;
  layout: LayoutSettings;
  onDragStart: (index: number) => void;
  onDragEnd: () => void;
  onDragOver: (index: number) => void;
  draggedIndex: number | null;
}

function DraggableCard({ 
  config, 
  index, 
  sectionId, 
  isEditing, 
  onCardUpdate, 
  onCardDelete, 
  layout,
  onDragStart,
  onDragEnd,
  onDragOver,
  draggedIndex
}: DraggableCardProps) {
  const isDragging = draggedIndex === index;
  const isDragTarget = draggedIndex !== null && draggedIndex !== index;

  const handleDragStart = (e: DragEvent) => {
    if (!isEditing) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
    onDragStart(index);
  };

  const handleDragOver = (e: DragEvent) => {
    if (!isEditing) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    onDragOver(index);
  };

  const handleDragEnd = () => {
    onDragEnd();
  };

  const handleDrop = (e: DragEvent) => {
    if (!isEditing) return;
    e.preventDefault();
    onDragEnd();
  };

  return (
    <div
      draggable={isEditing}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDrop={handleDrop}
      className={`
        group relative
        ${isDragging ? 'card-being-dragged' : ''}
        ${isDragTarget ? 'border-2 border-dashed border-primary/50 bg-primary/5' : ''}
        transition-all duration-200
        ${layout.gridType === 'masonry' ? 'break-inside-avoid mb-6' : ''}
        ${isEditing ? 'hover:ring-2 hover:ring-primary/20' : ''}
      `}
    >
      <EditableCard
        config={config}
        sectionId={sectionId}
        isEditing={isEditing}
        onUpdate={onCardUpdate}
        onDelete={onCardDelete}
        isDragging={isDragging}
        dragHandleProps={isEditing ? { 
          className: "card-drag-handle",
          title: "Drag to reorder"
        } : undefined}
      />
      {isEditing && (
        <div className="card-drag-handle">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 bg-background/80 hover:bg-background border"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <DotsThreeVertical className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
}

export function DragDropCardGrid({
  cards,
  sectionId,
  layout,
  isEditing,
  onCardUpdate,
  onCardDelete,
  onCardReorder,
  children
}: DragDropCardGridProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (index: number) => {
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      const newCards = [...cards];
      const draggedCard = newCards[draggedIndex];
      
      // Remove dragged card from its current position
      newCards.splice(draggedIndex, 1);
      
      // Insert it at the new position
      newCards.splice(dragOverIndex, 0, draggedCard);
      
      // Update positions
      const reorderedCards = newCards.map((card, index) => ({
        ...card,
        position: index
      }));
      
      onCardReorder(reorderedCards);
    }
    
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Helper function to move array items
  const arrayMove = <T,>(array: T[], from: number, to: number): T[] => {
    const result = [...array];
    const item = result.splice(from, 1)[0];
    result.splice(to, 0, item);
    return result;
  };

  // Get grid classes based on layout settings
  const getGridClasses = () => {
    const baseClasses = "grid gap-6 w-full";
    
    if (layout.gridType === 'auto') {
      return `${baseClasses} grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`;
    }
    
    if (layout.gridType === 'fixed') {
      const cols = layout.columns || 3;
      return `${baseClasses} grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(cols, 4)}`;
    }
    
    if (layout.gridType === 'masonry') {
      return `${baseClasses} columns-1 sm:columns-2 lg:columns-3 xl:columns-4`;
    }
    
    return baseClasses;
  };

  // If no cards and children provided, render children (for legacy support)
  if (cards.length === 0 && children) {
    return (
      <div className={`${getGridClasses()} ${layout.cardSize || 'card-normal'}`}>
        {children}
      </div>
    );
  }

  return (
    <div className={`${getGridClasses()} ${layout.cardSize || 'card-normal'} transition-colors`}>
      {cards.map((card, index) => (
        <DraggableCard
          key={card.id}
          config={card}
          index={index}
          sectionId={sectionId}
          isEditing={isEditing}
          onCardUpdate={onCardUpdate}
          onCardDelete={onCardDelete}
          layout={layout}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
          draggedIndex={draggedIndex}
        />
      ))}
      {children && (
        <div className="contents">
          {children}
        </div>
      )}
    </div>
  );
}