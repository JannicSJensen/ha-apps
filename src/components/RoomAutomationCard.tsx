import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Robot, 
  Plus, 
  Clock, 
  Lightbulb, 
  Thermometer, 
  Timer,
  Play,
  Pause,
  Trash2,
  Edit3,
  Save,
  X
} from "@phosphor-icons/react";
import { useKV } from '@github/spark/hooks';
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface RoomAutomationCardProps {
  areaId: string;
  devices: {
    [key: string]: any[];
  };
}

interface Automation {
  id: string;
  name: string;
  description: string;
  trigger: {
    type: 'time' | 'sensor' | 'device_state';
    value: string;
    entityId?: string;
  };
  actions: {
    entityId: string;
    service: string;
    data?: any;
  }[];
  enabled: boolean;
  conditions?: {
    entityId: string;
    state: string;
    operator: 'equals' | 'not_equals' | 'greater' | 'less';
  }[];
}

export function RoomAutomationCard({ areaId, devices }: RoomAutomationCardProps) {
  const [automations, setAutomations] = useKV<Automation[]>(`room-automations-${areaId}`, []);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newAutomation, setNewAutomation] = useState<Partial<Automation>>({
    name: '',
    description: '',
    trigger: { type: 'time', value: '07:00' },
    actions: [],
    enabled: true,
    conditions: []
  });

  const getAllDevices = () => {
    const allDevices: any[] = [];
    Object.values(devices).forEach(deviceList => {
      allDevices.push(...deviceList);
    });
    return allDevices;
  };

  const getDeviceDisplayName = (entityId: string) => {
    const device = getAllDevices().find(d => d.entity_id === entityId);
    return device?.attributes?.friendly_name || entityId;
  };

  const getDeviceDomain = (entityId: string) => {
    return entityId.split('.')[0];
  };

  const getServiceOptions = (domain: string) => {
    switch (domain) {
      case 'light':
        return ['turn_on', 'turn_off', 'toggle'];
      case 'switch':
        return ['turn_on', 'turn_off', 'toggle'];
      case 'climate':
        return ['set_temperature', 'set_hvac_mode'];
      case 'fan':
        return ['turn_on', 'turn_off', 'set_percentage'];
      case 'lock':
        return ['lock', 'unlock'];
      default:
        return ['turn_on', 'turn_off'];
    }
  };

  const handleCreateAutomation = () => {
    if (!newAutomation.name || !newAutomation.trigger?.value) {
      toast.error("Please provide a name and trigger for the automation");
      return;
    }

    if (newAutomation.actions?.length === 0) {
      toast.error("Please add at least one action");
      return;
    }

    const automation: Automation = {
      id: Date.now().toString(),
      name: newAutomation.name,
      description: newAutomation.description || '',
      trigger: newAutomation.trigger as Automation['trigger'],
      actions: newAutomation.actions || [],
      enabled: newAutomation.enabled ?? true,
      conditions: newAutomation.conditions || []
    };

    setAutomations(current => [...current, automation]);
    setNewAutomation({
      name: '',
      description: '',
      trigger: { type: 'time', value: '07:00' },
      actions: [],
      enabled: true,
      conditions: []
    });
    setIsCreating(false);
    toast.success("Automation created successfully");
  };

  const handleDeleteAutomation = (id: string) => {
    setAutomations(current => current.filter(auto => auto.id !== id));
    toast.success("Automation deleted");
  };

  const handleToggleAutomation = (id: string) => {
    setAutomations(current => 
      current.map(auto => 
        auto.id === id ? { ...auto, enabled: !auto.enabled } : auto
      )
    );
  };

  const addAction = () => {
    if (!newAutomation.actions) {
      setNewAutomation(prev => ({ ...prev, actions: [] }));
      return;
    }

    const allDevices = getAllDevices();
    if (allDevices.length === 0) {
      toast.error("No devices available to add actions for");
      return;
    }

    const firstDevice = allDevices[0];
    const domain = getDeviceDomain(firstDevice.entity_id);
    const services = getServiceOptions(domain);

    setNewAutomation(prev => ({
      ...prev,
      actions: [
        ...(prev.actions || []),
        {
          entityId: firstDevice.entity_id,
          service: services[0],
          data: {}
        }
      ]
    }));
  };

  const removeAction = (index: number) => {
    setNewAutomation(prev => ({
      ...prev,
      actions: prev.actions?.filter((_, i) => i !== index) || []
    }));
  };

  const updateAction = (index: number, field: string, value: any) => {
    setNewAutomation(prev => ({
      ...prev,
      actions: prev.actions?.map((action, i) => 
        i === index ? { ...action, [field]: value } : action
      ) || []
    }));
  };

  const predefinedAutomations = [
    {
      name: "Morning Lights",
      description: "Turn on lights at 7:00 AM",
      trigger: { type: 'time' as const, value: '07:00' },
      actions: devices.lights?.map(light => ({
        entityId: light.entity_id,
        service: 'turn_on',
        data: { brightness_pct: 80 }
      })) || []
    },
    {
      name: "Night Lights Off",
      description: "Turn off all lights at 11:00 PM",
      trigger: { type: 'time' as const, value: '23:00' },
      actions: devices.lights?.map(light => ({
        entityId: light.entity_id,
        service: 'turn_off',
        data: {}
      })) || []
    },
    {
      name: "Comfortable Temperature",
      description: "Set temperature to 72°F at 8:00 AM",
      trigger: { type: 'time' as const, value: '08:00' },
      actions: devices.climate?.map(climate => ({
        entityId: climate.entity_id,
        service: 'set_temperature',
        data: { temperature: 72 }
      })) || []
    }
  ];

  const createPredefinedAutomation = (template: any) => {
    if (template.actions.length === 0) {
      toast.error("No compatible devices found for this automation");
      return;
    }

    const automation: Automation = {
      id: Date.now().toString(),
      name: template.name,
      description: template.description,
      trigger: template.trigger,
      actions: template.actions,
      enabled: true,
      conditions: []
    };

    setAutomations(current => [...current, automation]);
    toast.success("Automation created from template");
  };

  const allDevices = getAllDevices();
  const hasDevices = allDevices.length > 0;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Robot className="h-5 w-5" />
            Room Automation
            <Badge variant="secondary">{automations.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!hasDevices ? (
            <div className="text-center py-8">
              <Robot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No devices available for automation</p>
            </div>
          ) : (
            <>
              {/* Quick Templates */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Quick Templates</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {predefinedAutomations.map((template, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => createPredefinedAutomation(template)}
                      disabled={template.actions.length === 0}
                      className="h-auto p-3 text-left"
                    >
                      <div>
                        <p className="font-medium text-sm">{template.name}</p>
                        <p className="text-xs text-muted-foreground">{template.description}</p>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Create New Automation */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Custom Automations</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCreating(!isCreating)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create New
                  </Button>
                </div>

                {isCreating && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Create Automation</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="auto-name">Name</Label>
                          <Input
                            id="auto-name"
                            value={newAutomation.name}
                            onChange={(e) => setNewAutomation(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="e.g., Morning Routine"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="auto-trigger">Trigger Time</Label>
                          <Input
                            id="auto-trigger"
                            type="time"
                            value={newAutomation.trigger?.value || '07:00'}
                            onChange={(e) => setNewAutomation(prev => ({
                              ...prev,
                              trigger: { ...prev.trigger!, value: e.target.value }
                            }))}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="auto-description">Description</Label>
                        <Textarea
                          id="auto-description"
                          value={newAutomation.description}
                          onChange={(e) => setNewAutomation(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="What does this automation do?"
                          rows={2}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>Actions</Label>
                          <Button variant="outline" size="sm" onClick={addAction}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Action
                          </Button>
                        </div>

                        {newAutomation.actions?.map((action, index) => (
                          <div key={index} className="flex items-center gap-2 p-3 border rounded-lg">
                            <Select 
                              value={action.entityId}
                              onValueChange={(value) => updateAction(index, 'entityId', value)}
                            >
                              <SelectTrigger className="flex-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {allDevices.map(device => (
                                  <SelectItem key={device.entity_id} value={device.entity_id}>
                                    {getDeviceDisplayName(device.entity_id)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>

                            <Select 
                              value={action.service}
                              onValueChange={(value) => updateAction(index, 'service', value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {getServiceOptions(getDeviceDomain(action.entityId)).map(service => (
                                  <SelectItem key={service} value={service}>
                                    {service}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAction(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-4">
                        <div className="flex items-center gap-2">
                          <Switch 
                            checked={newAutomation.enabled}
                            onCheckedChange={(enabled) => setNewAutomation(prev => ({ ...prev, enabled }))}
                          />
                          <Label>Enabled</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" onClick={() => setIsCreating(false)}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                          <Button onClick={handleCreateAutomation}>
                            <Save className="h-4 w-4 mr-2" />
                            Create
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Existing Automations */}
              {automations.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Active Automations</Label>
                  {automations.map((automation) => (
                    <Card key={automation.id} className={cn(!automation.enabled && "opacity-50")}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{automation.name}</h4>
                              <Badge variant={automation.enabled ? "default" : "secondary"}>
                                {automation.enabled ? "Enabled" : "Disabled"}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{automation.description}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Trigger: {automation.trigger.value}
                              </div>
                              <div className="flex items-center gap-1">
                                <Play className="h-3 w-3" />
                                {automation.actions.length} actions
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch 
                              checked={automation.enabled}
                              onCheckedChange={() => handleToggleAutomation(automation.id)}
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteAutomation(automation.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}