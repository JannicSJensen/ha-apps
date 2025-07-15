import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Pencil, Eye, Save, X, Grid3x3 } from "@phosphor-icons/react";
import { toast } from "sonner";
import { CardQuickActions } from "./CardQuickActions";
import { CardConfig } from "@/lib/types";

interface DashboardEditorControlsProps {
  isEditing: boolean;
  onEditModeChange: (editing: boolean) => void;
  onSave: () => void;
  onCancel: () => void;
  hasChanges: boolean;
  cards?: CardConfig[];
  sectionId?: string;
  onCardUpdate?: (cardId: string, cardType: string, customTitle?: string, customProps?: Record<string, any>) => void;
  onCardDelete?: (cardId: string) => void;
  onCardReorder?: (cards: CardConfig[]) => void;
}

export function DashboardEditorControls({
  isEditing,
  onEditModeChange,
  onSave,
  onCancel,
  hasChanges,
  cards = [],
  sectionId = '',
  onCardUpdate,
  onCardDelete,
  onCardReorder
}: DashboardEditorControlsProps) {
  const handleSave = () => {
    onSave();
    toast.success('Dashboard changes saved');
  };

  const handleCancel = () => {
    onCancel();
    toast.info('Dashboard changes cancelled');
  };

  const showQuickActions = cards.length > 0 && onCardUpdate && onCardDelete && onCardReorder;

  return (
    <Card className="mb-4">
      <CardContent className="py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="edit-mode"
                checked={isEditing}
                onCheckedChange={onEditModeChange}
              />
              <Label htmlFor="edit-mode" className="flex items-center gap-2">
                {isEditing ? (
                  <>
                    <Pencil className="h-4 w-4" />
                    Editing Mode
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    View Mode
                  </>
                )}
              </Label>
            </div>
            
            {isEditing && (
              <>
                <Separator orientation="vertical" className="h-6" />
                <div className="text-sm text-muted-foreground">
                  Hover over cards to edit • Drag to reorder
                </div>
                
                {showQuickActions && (
                  <>
                    <Separator orientation="vertical" className="h-6" />
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2"
                        >
                          <Grid3x3 className="h-4 w-4" />
                          Quick Actions
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl">
                        <CardQuickActions
                          cards={cards}
                          sectionId={sectionId}
                          onCardUpdate={onCardUpdate}
                          onCardDelete={onCardDelete}
                          onCardReorder={onCardReorder}
                        />
                      </DialogContent>
                    </Dialog>
                  </>
                )}
              </>
            )}
          </div>
          
          {isEditing && hasChanges && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                className="flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}