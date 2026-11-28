import { useState } from 'react';
import { useDragAndDrop } from '@/hooks/useDragAndDrop';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DotsThreeVertical, Info, CheckCircle } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

interface TestItem {
  id: string;
  title: string;
  content: string;
}

const initialItems: TestItem[] = [
  { id: '1', title: 'Item 1', content: 'This is the first item' },
  { id: '2', title: 'Item 2', content: 'This is the second item' },
  { id: '3', title: 'Item 3', content: 'This is the third item' },
  { id: '4', title: 'Item 4', content: 'This is the fourth item' },
  { id: '5', title: 'Item 5', content: 'This is the fifth item' },
];

export function DragDropTestSimple() {
  const [items, setItems] = useState<TestItem[]>(initialItems);
  const [isEditMode, setIsEditMode] = useState(false);
  const [dragOperations, setDragOperations] = useState<string[]>([]);

  const handleReorder = (fromIndex: number, toIndex: number) => {
    const newItems = [...items];
    const [movedItem] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, movedItem);
    setItems(newItems);
    
    const operation = `Moved "${movedItem.title}" from position ${fromIndex + 1} to ${toIndex + 1}`;
    setDragOperations(prev => [...prev, operation]);
    toast.success(operation);
  };

  const { getDragProps, dragState } = useDragAndDrop({
    onReorder: handleReorder,
    canDrag: (index) => isEditMode && index < items.length,
    onError: (error) => {
      console.error('Drag error:', error);
      toast.error(`Drag failed: ${error.message}`);
      setDragOperations(prev => [...prev, `ERROR: ${error.message}`]);
    },
    enableToasts: true
  });

  const clearOperations = () => {
    setDragOperations([]);
  };

  const resetItems = () => {
    setItems(initialItems);
    setDragOperations([]);
    toast.info('Items reset to original order');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Drag & Drop Test</h1>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsEditMode(!isEditMode)}
            variant={isEditMode ? "destructive" : "outline"}
          >
            {isEditMode ? 'Exit Edit Mode' : 'Enable Edit Mode'}
          </Button>
          <Button onClick={resetItems} variant="outline">
            Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Drag test area */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Drag Test Area</h2>
            {dragState.isDragging && (
              <Badge variant="secondary">
                <Info className="h-3 w-3 mr-1" />
                Dragging...
              </Badge>
            )}
          </div>
          
          <p className="text-muted-foreground">
            {isEditMode 
              ? 'Edit mode is ON. You can drag items to reorder them using the handle (⋮).' 
              : 'Edit mode is OFF. Click "Enable Edit Mode" to start dragging items.'
            }
          </p>

          <div className="space-y-2">
            {items.map((item, index) => {
              const dragProps = getDragProps(index);
              const isDragging = dragProps['data-dragging'];
              const isDragTarget = dragProps['data-drag-target'];
              
              return (
                <Card
                  key={item.id}
                  {...dragProps}
                  className={`
                    ${dragProps.className}
                    ${isDragging ? 'transform rotate-2 scale-105 shadow-lg z-10' : ''}
                    ${isDragTarget ? 'bg-primary/5 border-primary/30' : ''}
                    ${isEditMode ? 'border-dashed hover:border-primary/50' : ''}
                    group relative
                  `}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between">
                      <span className={isDragging ? 'text-primary' : ''}>{item.title}</span>
                      {isEditMode && (
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing">
                          <DotsThreeVertical className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{item.content}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">
                        Position: {index + 1}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        ID: {item.id}
                      </Badge>
                      {isDragging && (
                        <Badge variant="secondary" className="text-xs">
                          Dragging
                        </Badge>
                      )}
                      {isDragTarget && (
                        <Badge variant="secondary" className="text-xs">
                          Drop Zone
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Operation log */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Operation Log</h2>
            <Button onClick={clearOperations} variant="outline" size="sm">
              Clear Log
            </Button>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Drag Operations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {dragOperations.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">
                    No operations yet. Try dragging some items!
                  </p>
                ) : (
                  dragOperations.map((operation, index) => (
                    <div
                      key={index}
                      className={`text-sm p-2 rounded border-l-4 ${
                        operation.startsWith('ERROR:') 
                          ? 'border-destructive bg-destructive/5' 
                          : 'border-primary bg-primary/5'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-primary" />
                        <span className="text-xs text-muted-foreground">
                          {new Date().toLocaleTimeString()}
                        </span>
                      </div>
                      {operation}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-base">Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold mb-2">How to Test:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>1. Click "Enable Edit Mode"</li>
                <li>2. Hover over any item to see the drag handle (⋮)</li>
                <li>3. Click and drag using the handle</li>
                <li>4. Drop in a new position</li>
                <li>5. Check the operation log for results</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Expected Behavior:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Items should reorder when dropped</li>
                <li>• Success messages should appear</li>
                <li>• Visual feedback during drag</li>
                <li>• Error handling for failed operations</li>
                <li>• Drag state resets after completion</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}