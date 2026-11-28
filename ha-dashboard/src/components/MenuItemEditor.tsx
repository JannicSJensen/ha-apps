import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PencilSimple, Sparkle } from "@phosphor-icons/react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useKV } from '@github/spark/hooks';
import { toast } from "sonner";
import { NavItem, iconMap } from "./Sidebar";
import { ThemedNamingSuggestions } from "./ThemedNamingSuggestions";

const editFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  iconName: z.string().min(1, "Icon is required"),
});

// Helper function to determine menu item category for themed naming
function getMenuItemCategory(item: NavItem): 'device' | 'room' | 'feature' | 'system' {
  const deviceKeywords = ['light', 'energy', 'switch', 'climate', 'fan', 'weather', 'security', 'lock', 'camera', 'water', 'garden', 'plant'];
  const roomKeywords = ['room', 'bedroom', 'kitchen', 'bathroom', 'office', 'garage', 'living', 'dining'];
  const featureKeywords = ['smart', 'group', 'discovery', 'analytics', 'automation', 'intelligent'];
  const systemKeywords = ['overview', 'settings', 'template', 'dashboard', 'config'];

  const titleLower = item.title.toLowerCase();
  const idLower = item.id.toLowerCase();

  if (deviceKeywords.some(keyword => titleLower.includes(keyword) || idLower.includes(keyword))) {
    return 'device';
  }
  if (roomKeywords.some(keyword => titleLower.includes(keyword) || idLower.includes(keyword))) {
    return 'room';
  }
  if (featureKeywords.some(keyword => titleLower.includes(keyword) || idLower.includes(keyword))) {
    return 'feature';
  }
  if (systemKeywords.some(keyword => titleLower.includes(keyword) || idLower.includes(keyword))) {
    return 'system';
  }

  return 'device'; // Default fallback
}

interface MenuItemEditorProps {
  item: NavItem;
  onUpdate?: () => void;
}

export function MenuItemEditor({ item, onUpdate }: MenuItemEditorProps) {
  const [open, setOpen] = useState(false);
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", []);
  
  const form = useForm<z.infer<typeof editFormSchema>>({
    resolver: zodResolver(editFormSchema),
    defaultValues: {
      title: item.title,
      iconName: item.iconName,
    },
  });

  const onSubmit = (values: z.infer<typeof editFormSchema>) => {
    try {
      // Update the item in the nav items array
      setNavItems(current => 
        current.map(navItem => 
          navItem.id === item.id 
            ? { ...navItem, title: values.title, iconName: values.iconName }
            : navItem
        )
      );
      
      toast.success(`Updated menu item: ${values.title}`);
      setOpen(false);
      onUpdate?.();
    } catch (error) {
      console.error('Error updating menu item:', error);
      toast.error('Failed to update menu item');
    }
  };

  // Reset form when dialog opens
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      form.reset({
        title: item.title,
        iconName: item.iconName,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-muted-foreground hover:text-primary"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
      >
        <PencilSimple className="h-3 w-3" />
      </Button>
      
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Edit Menu Item</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center justify-between">
                    Title
                    <ThemedNamingSuggestions
                      currentName={field.value}
                      onNameSelect={(name) => {
                        field.onChange(name);
                        form.setValue('title', name);
                      }}
                      category={getMenuItemCategory(item)}
                      trigger={
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <Sparkle className="h-3 w-3" />
                        </Button>
                      }
                    />
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Menu item title" 
                      {...field} 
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
                    value={field.value}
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
            
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Update Menu Item</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}