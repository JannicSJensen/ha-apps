import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Sliders, LayoutIcon, Lightning } from "@phosphor-icons/react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useKV } from '@github/spark/hooks';
import { toast } from "sonner";
import { NavItem } from "./Sidebar";
import { DashboardLayoutSettings, defaultLayoutSettings, LayoutPreset } from "@/lib/types";

const formSchema = z.object({
  gridCols: z.object({
    sm: z.coerce.number().min(1).max(4),
    md: z.coerce.number().min(1).max(6),
    lg: z.coerce.number().min(1).max(8),
    xl: z.coerce.number().min(1).max(12),
  }),
  gapSize: z.enum(["small", "medium", "large"]),
  cardSize: z.enum(["compact", "normal", "large"]),
  showTitle: z.boolean(),
});

interface DashboardLayoutEditorProps {
  section: string;
}

export function DashboardLayoutEditor({ section }: DashboardLayoutEditorProps) {
  const [open, setOpen] = useState(false);
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", []);
  const [layoutPresets] = useKV<LayoutPreset[]>("layout-presets", []);
  
  // Find the active menu item
  const activeMenuItem = navItems.find(item => item.id === section);
  const currentSettings = activeMenuItem?.layoutSettings || defaultLayoutSettings;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gridCols: currentSettings.gridCols,
      gapSize: currentSettings.gapSize,
      cardSize: currentSettings.cardSize,
      showTitle: currentSettings.showTitle,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Update the menu item with new layout settings
    setNavItems(current => 
      current.map(item => 
        item.id === section 
          ? { ...item, layoutSettings: values as DashboardLayoutSettings }
          : item
      )
    );

    toast.success(`Updated layout settings for ${activeMenuItem?.title || section}`);
    setOpen(false);
  };
  
  // Apply a layout preset to the current dashboard
  const applyPreset = (preset: LayoutPreset) => {
    // Update form values
    form.reset({
      gridCols: preset.settings.gridCols,
      gapSize: preset.settings.gapSize,
      cardSize: preset.settings.cardSize,
      showTitle: preset.settings.showTitle,
    });
    
    // Update the menu item immediately
    setNavItems(current => 
      current.map(item => 
        item.id === section 
          ? { ...item, layoutSettings: preset.settings }
          : item
      )
    );
    
    toast.success(`Applied "${preset.name}" layout to this dashboard`);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Sliders className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setOpen(true)}>
              <Sliders className="h-4 w-4 mr-2" />
              Customize Layout
            </DropdownMenuItem>
            
            {layoutPresets.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5 text-xs text-muted-foreground">
                  Apply Layout Preset
                </div>
                {layoutPresets.map(preset => (
                  <DropdownMenuItem 
                    key={preset.id}
                    onClick={() => applyPreset(preset)}
                  >
                    <Lightning className="h-4 w-4 mr-2" />
                    {preset.name}
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Dashboard Layout Settings</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="cardSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Card Size</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="compact">Compact</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gapSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gap Size</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="small">Small</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="showTitle"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Show Dashboard Title</FormLabel>
                      <FormDescription>
                        Display the section title at the top of the dashboard
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <div className="space-y-2">
                <FormLabel>Columns per screen size</FormLabel>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <FormField
                    control={form.control}
                    name="gridCols.sm"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Small (Mobile)</FormLabel>
                        <FormControl>
                          <Select 
                            onValueChange={field.onChange} 
                            value={String(field.value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[1, 2].map(num => (
                                <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="gridCols.md"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Medium (Tablet)</FormLabel>
                        <FormControl>
                          <Select 
                            onValueChange={field.onChange} 
                            value={String(field.value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[1, 2, 3].map(num => (
                                <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="gridCols.lg"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Large (Desktop)</FormLabel>
                        <FormControl>
                          <Select 
                            onValueChange={field.onChange} 
                            value={String(field.value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[2, 3, 4].map(num => (
                                <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="gridCols.xl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Large (Wide)</FormLabel>
                        <FormControl>
                          <Select 
                            onValueChange={field.onChange} 
                            value={String(field.value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[2, 3, 4, 5, 6].map(num => (
                                <SelectItem key={num} value={String(num)}>{num}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
            
            <DialogFooter className="gap-2 sm:gap-0">
              {layoutPresets.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="outline" className="mr-auto">
                      <LayoutIcon className="h-4 w-4 mr-2" />
                      Apply Preset
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {layoutPresets.map(preset => (
                      <DropdownMenuItem 
                        key={preset.id}
                        onClick={() => applyPreset(preset)}
                      >
                        {preset.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Save Layout</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}