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
  X 
} from "@phosphor-icons/react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useKV } from '@github/spark/hooks';
import { toast } from "sonner";
import { NavItem, iconMap } from "./Sidebar";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  iconName: z.string().min(1, "Icon is required"),
  id: z.string().min(1, "ID is required").regex(/^[a-z0-9-]+$/, "ID must contain only lowercase letters, numbers, and hyphens"),
  dashboardType: z.enum(["default", "rooms", "custom"]),
});

export function MenuEditor() {
  const [open, setOpen] = useState(false);
  const [navItems, setNavItems] = useKV<NavItem[]>("menu-items", []);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      iconName: "House",
      id: "",
      dashboardType: "custom",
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
  };

  function generateIdFromTitle(title: string) {
    return title.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1">
          <Plus className="h-4 w-4" />
          Add Menu Item
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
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
                    onValueChange={field.onChange} 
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