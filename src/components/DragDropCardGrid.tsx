import { ReactNode } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "react-beautiful-dnd";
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
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(cards);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update positions
    const reorderedCards = items.map((card, index) => ({
      ...card,
      position: index
    }));

    onCardReorder(reorderedCards);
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
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId={sectionId} direction={layout.gridType === 'masonry' ? 'vertical' : 'horizontal'}>
        {(provided, snapshot) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className={`${getGridClasses()} ${layout.cardSize || 'card-normal'} ${
              snapshot.isDraggingOver ? 'bg-muted/20 rounded-lg' : ''
            } transition-colors`}
          >
            {cards.map((card, index) => (
              <Draggable 
                key={card.id} 
                draggableId={card.id} 
                index={index}
                isDragDisabled={!isEditing}
              >
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`${
                      snapshot.isDragging ? 'rotate-2 scale-105 shadow-lg z-50' : ''
                    } ${
                      isEditing ? 'cursor-move' : 'cursor-default'
                    } transition-all duration-200`}
                    style={{
                      ...provided.draggableProps.style,
                      ...(layout.gridType === 'masonry' && {
                        breakInside: 'avoid',
                        marginBottom: '1.5rem'
                      })
                    }}
                  >
                    <EditableCard
                      config={card}
                      sectionId={sectionId}
                      isEditing={isEditing}
                      onUpdate={onCardUpdate}
                      onDelete={onCardDelete}
                      isDragging={snapshot.isDragging}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
            {children && (
              <div className="contents">
                {children}
              </div>
            )}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}