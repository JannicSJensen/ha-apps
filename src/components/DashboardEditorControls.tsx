import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Pencil, Eye, Save, X } from "@phosphor-icons/react";
import { toast } from "sonner";

interface DashboardEditorControlsProps {
  isEditing: boolean;
  onEditModeChange: (editing: boolean) => void;
  onSave: () => void;
  onCancel: () => void;
  hasChanges: boolean;
}

export function DashboardEditorControls({
  isEditing,
  onEditModeChange,
  onSave,
  onCancel,
  hasChanges
}: DashboardEditorControlsProps) {
  const handleSave = () => {
    onSave();
    toast.success('Dashboard changes saved');
  };

  const handleCancel = () => {
    onCancel();
    toast.info('Dashboard changes cancelled');
  };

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
                  Hover over cards to edit or reorder them
                </div>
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