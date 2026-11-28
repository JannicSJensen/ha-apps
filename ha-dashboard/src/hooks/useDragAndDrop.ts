import { useState, useCallback, useRef, DragEvent, useEffect } from 'react';
import { toast } from 'sonner';

export interface DragState {
  isDragging: boolean;
  draggedIndex: number | null;
  dragOverIndex: number | null;
}

export interface DragHandlers {
  onDragStart: (index: number) => void;
  onDragOver: (index: number) => void;
  onDragEnd: () => void;
  onDrop: (e: DragEvent) => void;
}

export interface UseDragAndDropOptions {
  onReorder: (fromIndex: number, toIndex: number) => void;
  canDrag?: (index: number) => boolean;
  onError?: (error: Error) => void;
  enableToasts?: boolean;
}

export function useDragAndDrop({
  onReorder,
  canDrag = () => true,
  onError,
  enableToasts = true
}: UseDragAndDropOptions) {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedIndex: null,
    dragOverIndex: null
  });

  const dragTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dragStartTime = useRef<number | null>(null);

  const handleError = useCallback((error: Error, context: string) => {
    console.error(`Drag and drop error (${context}):`, error);
    if (onError) {
      onError(error);
    } else if (enableToasts) {
      toast.error(`Drag operation failed: ${error.message}`);
    }
  }, [onError, enableToasts]);

  const resetDragState = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedIndex: null,
      dragOverIndex: null
    });
    
    if (dragTimeoutRef.current) {
      clearTimeout(dragTimeoutRef.current);
      dragTimeoutRef.current = null;
    }
    
    dragStartTime.current = null;
  }, []);

  // Auto-cleanup on unmount
  useEffect(() => {
    return () => {
      if (dragTimeoutRef.current) {
        clearTimeout(dragTimeoutRef.current);
      }
    };
  }, []);

  const handleDragStart = useCallback((index: number) => {
    try {
      if (!canDrag(index)) {
        throw new Error('Item cannot be dragged');
      }

      dragStartTime.current = Date.now();
      
      setDragState({
        isDragging: true,
        draggedIndex: index,
        dragOverIndex: null
      });

      // Auto-reset after 15 seconds to prevent stuck state
      dragTimeoutRef.current = setTimeout(() => {
        resetDragState();
        if (enableToasts) {
          toast.warning('Drag operation timed out');
        }
      }, 15000);
    } catch (error) {
      handleError(error as Error, 'drag start');
    }
  }, [canDrag, resetDragState, handleError, enableToasts]);

  const handleDragOver = useCallback((index: number) => {
    try {
      if (!dragState.isDragging || dragState.draggedIndex === null) {
        return;
      }

      // Only update if different from current drag over index
      if (dragState.dragOverIndex !== index) {
        setDragState(prev => ({
          ...prev,
          dragOverIndex: index
        }));
      }
    } catch (error) {
      handleError(error as Error, 'drag over');
    }
  }, [dragState.isDragging, dragState.draggedIndex, dragState.dragOverIndex, handleError]);

  const handleDragEnd = useCallback(() => {
    try {
      const { draggedIndex, dragOverIndex } = dragState;
      
      if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
        // Measure drag duration for UX feedback
        const dragDuration = dragStartTime.current ? Date.now() - dragStartTime.current : 0;
        
        onReorder(draggedIndex, dragOverIndex);
        
        if (enableToasts) {
          toast.success('Items reordered successfully');
        }
        
        // Log performance for debugging
        if (dragDuration > 5000) {
          console.warn('Long drag operation detected:', dragDuration + 'ms');
        }
      }
    } catch (error) {
      handleError(error as Error, 'drag end');
    } finally {
      resetDragState();
    }
  }, [dragState, onReorder, resetDragState, handleError, enableToasts]);

  const handleDrop = useCallback((e: DragEvent) => {
    try {
      e.preventDefault();
      e.stopPropagation();
      handleDragEnd();
    } catch (error) {
      handleError(error as Error, 'drop');
    }
  }, [handleDragEnd, handleError]);

  const getDragProps = useCallback((index: number) => {
    const isDragging = dragState.draggedIndex === index;
    const isDragTarget = dragState.draggedIndex !== null && dragState.draggedIndex !== index;
    const canDragItem = canDrag(index);

    return {
      draggable: canDragItem,
      'data-dragging': isDragging,
      'data-drag-target': isDragTarget,
      'data-index': index,
      onDragStart: (e: DragEvent) => {
        if (!canDragItem) {
          e.preventDefault();
          return;
        }
        
        try {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', index.toString());
          e.dataTransfer.setData('application/x-drag-index', index.toString());
          
          // Add a small delay to allow the drag to register
          setTimeout(() => {
            handleDragStart(index);
          }, 0);
        } catch (error) {
          e.preventDefault();
          handleError(error as Error, 'drag start event');
        }
      },
      onDragOver: (e: DragEvent) => {
        if (!canDragItem || !dragState.isDragging) return;
        
        try {
          e.preventDefault();
          e.stopPropagation();
          e.dataTransfer.dropEffect = 'move';
          handleDragOver(index);
        } catch (error) {
          handleError(error as Error, 'drag over event');
        }
      },
      onDragEnd: (e: DragEvent) => {
        try {
          e.preventDefault();
          handleDragEnd();
        } catch (error) {
          handleError(error as Error, 'drag end event');
        }
      },
      onDrop: handleDrop,
      onDragLeave: (e: DragEvent) => {
        try {
          e.preventDefault();
          e.stopPropagation();
        } catch (error) {
          handleError(error as Error, 'drag leave event');
        }
      },
      className: `
        ${isDragging ? 'dragging' : ''}
        ${isDragTarget ? 'drag-over' : ''}
        ${canDragItem ? 'draggable-item' : ''}
        transition-all duration-200
      `.trim()
    };
  }, [dragState, canDrag, handleDragStart, handleDragOver, handleDragEnd, handleDrop, handleError]);

  return {
    dragState,
    getDragProps,
    resetDragState,
    handlers: {
      onDragStart: handleDragStart,
      onDragOver: handleDragOver,
      onDragEnd: handleDragEnd,
      onDrop: handleDrop
    }
  };
}