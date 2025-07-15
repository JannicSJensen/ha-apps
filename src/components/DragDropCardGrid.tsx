import { ReactNode, useState } from "react";
import { 
  DndContext, 
  DragEndEvent, 
  DragOverlay, 
  DragStartEvent, 
  PointerSensor, 
  useSensor, 
  useSensors,
  closestCenter
} from '@dnd-kit/core';
import { 
  SortableContext, 
  useSortable, 
  rectSortingStrategy,
  arrayMove
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CardConfig, LayoutSettings } from "@/lib/types";
import { EditableCard } from "./EditableCard";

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

interface SortableCardProps {
  config: CardConfig;
  sectionId: string;
  isEditing: boolean;
  onCardUpdate: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onCardDelete: (cardId: string) => void;
  layout: LayoutSettings;
}

function SortableCard({ config, sectionId, isEditing, onCardUpdate, onCardDelete, layout }: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: config.id,
    disabled: !isEditing
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1000 : 'auto',
    opacity: isDragging ? 0.5 : 1,
    ...(layout.gridType === 'masonry' && {
      breakInside: 'avoid',
      marginBottom: '1.5rem'
    })
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${isDragging ? 'rotate-2 scale-105 shadow-lg z-50' : ''} transition-all duration-200`}
    >
      <EditableCard
        config={config}
        sectionId={sectionId}
        isEditing={isEditing}
        onUpdate={onCardUpdate}
        onDelete={onCardDelete}
        isDragging={isDragging}
        dragHandleProps={isEditing ? { ...listeners, ...attributes } : undefined}
      />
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
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    if (active.id !== over.id) {
      const oldIndex = cards.findIndex(card => card.id === active.id);
      const newIndex = cards.findIndex(card => card.id === over.id);
      
      const reorderedCards = arrayMove(cards, oldIndex, newIndex);
      
      // Update positions
      const cardsWithUpdatedPositions = reorderedCards.map((card, index) => ({
        ...card,
        position: index
      }));
      
      onCardReorder(cardsWithUpdatedPositions);
    }
    
    setActiveId(null);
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

  const sortableItems = cards.map(card => card.id);
  const draggedCard = activeId ? cards.find(card => card.id === activeId) : null;

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={sortableItems} strategy={rectSortingStrategy}>
        <div className={`${getGridClasses()} ${layout.cardSize || 'card-normal'} transition-colors`}>
          {cards.map((card) => (
            <SortableCard
              key={card.id}
              config={card}
              sectionId={sectionId}
              isEditing={isEditing}
              onCardUpdate={onCardUpdate}
              onCardDelete={onCardDelete}
              layout={layout}
            />
          ))}
          {children && (
            <div className="contents">
              {children}
            </div>
          )}
        </div>
      </SortableContext>
      
      <DragOverlay>
        {draggedCard && (
          <div className="rotate-2 scale-105 shadow-lg z-50">
            <EditableCard
              config={draggedCard}
              sectionId={sectionId}
              isEditing={isEditing}
              onUpdate={onCardUpdate}
              onDelete={onCardDelete}
              isDragging={true}
            />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}