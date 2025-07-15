import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { DragDropCardGrid } from "./DragDropCardGrid";
import { useKV } from '@github/spark/hooks';
import { CardConfig, LayoutSettings } from "@/lib/types";

const defaultLayout: LayoutSettings = {
  gridType: 'auto',
  columns: 3,
  cardSize: 'card-normal',
  spacing: 'medium',
  showCardTitles: true,
  cardTitleStyle: 'default',
  responsiveBreakpoints: {
    sm: 1,
    md: 2,
    lg: 3,
    xl: 4
  }
};

const initialCards: CardConfig[] = [
  {
    id: 'test-card-1',
    type: 'light',
    entity: 'light.test_1',
    title: 'Test Light 1',
    position: 0,
    customProps: {}
  },
  {
    id: 'test-card-2',
    type: 'switch',
    entity: 'switch.test_2',
    title: 'Test Switch 2',
    position: 1,
    customProps: {}
  },
  {
    id: 'test-card-3',
    type: 'sensor',
    entity: 'sensor.test_3',
    title: 'Test Sensor 3',
    position: 2,
    customProps: {}
  }
];

export function DragDropTestSimple() {
  const [cards, setCards] = useKV<CardConfig[]>("simple-test-cards", initialCards);
  const [isEditing, setIsEditing] = useState(false);
  const [dragCount, setDragCount] = useState(0);

  const handleCardReorder = (newCards: CardConfig[]) => {
    setCards(newCards);
    setDragCount(prev => prev + 1);
    toast.success(`Cards reordered! (${dragCount + 1} times)`);
  };

  const handleCardUpdate = (cardId: string, cardType: string, customTitle?: string) => {
    setCards(current => current.map(card => 
      card.id === cardId 
        ? { ...card, type: cardType, title: customTitle || card.title }
        : card
    ));
    toast.info(`Card ${cardId} updated`);
  };

  const handleCardDelete = (cardId: string) => {
    setCards(current => current.filter(card => card.id !== cardId));
    toast.info(`Card ${cardId} deleted`);
  };

  const resetCards = () => {
    setCards(initialCards);
    setDragCount(0);
    toast.success("Cards reset to initial state");
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Simple Drag & Drop Test</h1>
          <p className="text-muted-foreground">Test card reordering functionality</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline">Drag Events: {dragCount}</Badge>
          <Button onClick={resetCards} variant="outline">Reset Cards</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Controls</CardTitle>
          <CardDescription>Enable edit mode to test drag and drop</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Switch
              id="edit-mode"
              checked={isEditing}
              onCheckedChange={setIsEditing}
            />
            <Label htmlFor="edit-mode">Edit Mode (enables drag & drop)</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Cards</CardTitle>
          <CardDescription>
            {isEditing 
              ? "Drag cards to reorder them - look for drag handles and visual feedback"
              : "Enable edit mode to test drag functionality"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DragDropCardGrid
            cards={cards}
            sectionId="test-section"
            layout={defaultLayout}
            isEditing={isEditing}
            onCardUpdate={handleCardUpdate}
            onCardDelete={handleCardDelete}
            onCardReorder={handleCardReorder}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <h4 className="font-semibold mb-2">How to test:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Toggle "Edit Mode" above</li>
              <li>Look for drag handles on cards (three dots icon)</li>
              <li>Click and drag cards to reorder them</li>
              <li>Watch for visual feedback during drag</li>
              <li>Check that the "Drag Events" counter increases</li>
              <li>Verify cards maintain their content after reordering</li>
            </ol>
          </div>
          <div className="mt-4">
            <h4 className="font-semibold mb-2">Expected behaviors:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>Cards become draggable only in edit mode</li>
              <li>Drag handles appear on hover</li>
              <li>Visual feedback during drag (opacity, scaling)</li>
              <li>Drop zones highlight appropriately</li>
              <li>Changes persist and trigger success toast</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}