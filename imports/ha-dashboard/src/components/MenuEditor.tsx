import React, { useState } from "react";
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
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  PencilSimple, 
  Plus, 
  X,
  CaretDown
} from "@phosphor-icons/react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useKV } from '@github/spark/hooks';
import { toast } from "sonner";
import { NavItem, iconMap, defaultNavItems } from "./Sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DashboardLayoutSettings, defaultLayoutSettings } from "@/lib/types";
import { Switch } from "@/components/ui/switch";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  iconName: z.string().min(1, "Icon is required"),
  id: z.string().min(1, "ID is required").regex(/^[a-z0-9-]+$/, "ID must contain only lowercase letters, numbers, and hyphens"),
  dashboardType: z.enum(["default", "rooms", "custom"]),
  layoutSettings: z.object({
    gridCols: z.object({
      sm: z.coerce.number().min(1).max(4),
      md: z.coerce.number().min(1).max(6),
      lg: z.coerce.number().min(1).max(8),
      xl: z.coerce.number().min(1).max(12),
    }),
    gapSize: z.enum(["small", "medium", "large"]),
    cardSize: z.enum(["compact", "normal", "large"]),
    showTitle: z.boolean(),
  }),
});

export function MenuEditor() {
  const [open, setOpen] = useState(false);
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", defaultNavItems);
  const [showLayoutSettings, setShowLayoutSettings] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      iconName: "House",
      id: "",
      dashboardType: "custom",
      layoutSettings: defaultLayoutSettings,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Check if ID is already in use
    if (navItems.some(item => item.id === values.id)) {
      form.setError("id", { 
        type: "manual", 
        message: "This ID is already in use" 
      });
      return;
    }

    // Add the new menu item
    const newItem: NavItem = {
      ...values,
      editable: true
    };

    setNavItems(current => [...current, newItem]);
    toast.success(`Added new menu item: ${values.title}`);
    setOpen(false);
    form.reset();
    setShowLayoutSettings(false);
  };

  function generateIdFromTitle(title: string) {
    return title.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  }

  const dashboardType = form.watch("dashboardType");
  const showAdvancedLayoutOptions = dashboardType === "custom";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1">
          <Plus className="h-4 w-4" />
          Add Menu Item
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Add New Menu Item</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Menu item title" 
                      {...field} 
                      onChange={(e) => {
                        field.onChange(e);
                        // Generate ID from title if ID is empty
                        const currentId = form.getValues("id");
                        if (!currentId) {
                          form.setValue("id", generateIdFromTitle(e.target.value));
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="iconName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an icon" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.keys(iconMap).map((iconName) => (
                        <SelectItem key={iconName} value={iconName} className="flex items-center gap-2">
                          <span className="text-xl mr-2">
                            {iconMap[iconName]}
                          </span>
                          {iconName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ID</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Unique identifier" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dashboardType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dashboard Type</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      // If changing to something other than custom, hide layout settings
                      if (value !== "custom") {
                        setShowLayoutSettings(false);
                      }
                    }}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select dashboard type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="custom">Custom Dashboard</SelectItem>
                      <SelectItem value="rooms">Rooms Dashboard</SelectItem>
                      <SelectItem value="default">Default Dashboard</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {showAdvancedLayoutOptions && (
              <Collapsible open={showLayoutSettings} onOpenChange={setShowLayoutSettings} className="border rounded-md p-4 bg-muted/20">
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="flex w-full justify-between p-2">
                    <span>Layout Settings</span>
                    <CaretDown className={`h-5 w-5 transition-transform ${showLayoutSettings ? 'rotate-180' : ''}`} />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 mt-2">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="layoutSettings.cardSize"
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
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="layoutSettings.gapSize"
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
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="layoutSettings.showTitle"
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
                        name="layoutSettings.gridCols.sm"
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="layoutSettings.gridCols.md"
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="layoutSettings.gridCols.lg"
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="layoutSettings.gridCols.xl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>XLarge (Wide)</FormLabel>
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}
            
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Add Menu Item</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}