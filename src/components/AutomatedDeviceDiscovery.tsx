import React, { useState, useEffect } from 'react';
import { useDeviceDiscovery } from '@/hooks/useDeviceDiscovery';
import { useAutoDiscovery } from '@/hooks/useAutoDiscovery';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  AlertTriangle,
  ArrowPathRoundedSquare,
  CheckCircle,
  Devices,
  FunnelSimple,
  HouseLine,
  MagnifyingGlass,
  PlusCircle,
  Sparkle,
  WarningCircle
} from '@phosphor-icons/react';
import { toast } from 'sonner';

export function AutomatedDeviceDiscovery() {
  const {
    discoveredDevices,
    deviceGroups,
    discoveryStats,
    isDiscovering,
    lastDiscoveryTime,
    discoverDevices,
    createCustomGroup,
    deleteGroup,
    getDevicesByFilter,
    loading
  } = useDeviceDiscovery();

  const {
    config: autoConfig,
    updateConfig: updateAutoConfig,
    notifications,
    unreadNotifications,
    runDiscovery: runAutoDiscovery,
    isRunning: isAutoRunning
  } = useAutoDiscovery();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('all');
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);

  // Filter devices based on current filters
  const filteredDevices = React.useMemo(() => {
    let filtered = discoveredDevices;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(device => 
        device.friendlyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        device.entityId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply other filters
    const filterOptions = {
      domain: selectedDomain !== 'all' ? selectedDomain : undefined,
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      area: selectedArea !== 'all' ? selectedArea : undefined,
      availability: selectedAvailability !== 'all' ? selectedAvailability as any : undefined
    };

    return getDevicesByFilter(filterOptions).filter(device => {
      if (searchTerm) {
        return device.friendlyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
               device.entityId.toLowerCase().includes(searchTerm.toLowerCase());
      }
      return true;
    });
  }, [discoveredDevices, searchTerm, selectedDomain, selectedCategory, selectedArea, selectedAvailability, getDevicesByFilter]);

  // Get unique values for filter dropdowns
  const filterOptions = React.useMemo(() => {
    return {
      domains: [...new Set(discoveredDevices.map(d => d.domain))].sort(),
      categories: [...new Set(discoveredDevices.map(d => d.category))].sort(),
      areas: [...new Set(discoveredDevices.map(d => d.areaName).filter(Boolean))].sort()
    };
  }, [discoveredDevices]);

  // Handle device selection for custom group creation
  const toggleDeviceSelection = (entityId: string) => {
    setSelectedDevices(prev => 
      prev.includes(entityId) 
        ? prev.filter(id => id !== entityId)
        : [...prev, entityId]
    );
  };

  // Create custom group
  const handleCreateCustomGroup = () => {
    if (!newGroupName.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    if (selectedDevices.length === 0) {
      toast.error('Please select at least one device');
      return;
    }

    createCustomGroup(newGroupName, selectedDevices);
    setIsCreateGroupOpen(false);
    setNewGroupName('');
    setSelectedDevices([]);
  };

  // Format last discovery time
  const formatLastDiscovery = (timestamp: number) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Discovering devices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with stats and actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Sparkle className="h-6 w-6 text-primary" />
            Device Discovery
          </h2>
          <p className="text-muted-foreground mt-1">
            Last discovery: {formatLastDiscovery(lastDiscoveryTime)}
            {isAutoRunning && (
              <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                Auto-discovery active
              </span>
            )}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            onClick={() => {
              discoverDevices();
              runAutoDiscovery();
            }}
            disabled={isDiscovering}
            variant="outline"
            size="sm"
          >
            {isDiscovering ? (
              <ArrowPathRoundedSquare className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <ArrowPathRoundedSquare className="h-4 w-4 mr-2" />
            )}
            {isAutoRunning ? 'Force Discovery' : 'Start Discovery'}
          </Button>
          
          <Dialog open={isCreateGroupOpen} onOpenChange={setIsCreateGroupOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <PlusCircle className="h-4 w-4 mr-2" />
                Create Group
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Custom Device Group</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Group name..."
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                />
                <div className="text-sm text-muted-foreground">
                  Selected devices: {selectedDevices.length}
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreateCustomGroup} disabled={!newGroupName.trim() || selectedDevices.length === 0}>
                    Create Group
                  </Button>
                  <Button variant="outline" onClick={() => setIsCreateGroupOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Devices className="h-4 w-4" />
              Total Devices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{discoveryStats.totalDevices}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Available
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{discoveryStats.availableDevices}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <WarningCircle className="h-4 w-4 text-yellow-500" />
              Unavailable
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">{discoveryStats.unavailableDevices}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Sparkle className="h-4 w-4 text-blue-500" />
              New Devices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{discoveryStats.newDevices}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="devices" className="w-full">
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="devices">Devices</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="devices" className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="relative flex-1">
              <Input
                placeholder="Search devices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              <MagnifyingGlass className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <Select value={selectedDomain} onValueChange={setSelectedDomain}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Domain" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Domains</SelectItem>
                  {filterOptions.domains.map(domain => (
                    <SelectItem key={domain} value={domain}>{domain}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {filterOptions.categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedArea} onValueChange={setSelectedArea}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Area" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Areas</SelectItem>
                  {filterOptions.areas.map(area => (
                    <SelectItem key={area} value={area}>{area}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedAvailability} onValueChange={setSelectedAvailability}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="unavailable">Unavailable</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Devices List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Discovered Devices ({filteredDevices.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {filteredDevices.map(device => (
                    <div
                      key={device.entityId}
                      className={`flex items-center justify-between p-3 rounded-lg border hover:bg-secondary/20 transition-colors ${
                        selectedDevices.includes(device.entityId) ? 'bg-secondary/30 border-primary' : ''
                      }`}
                      onClick={() => toggleDeviceSelection(device.entityId)}
                    >
                      <div className="flex-1">
                        <div className="font-medium">{device.friendlyName}</div>
                        <div className="text-sm text-muted-foreground">{device.entityId}</div>
                        <div className="flex gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {device.domain}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {device.category}
                          </Badge>
                          {device.areaName && (
                            <Badge variant="outline" className="text-xs">
                              <HouseLine className="h-3 w-3 mr-1" />
                              {device.areaName}
                            </Badge>
                          )}
                          <Badge 
                            variant={device.availability === 'available' ? 'default' : 'destructive'}
                            className="text-xs"
                          >
                            {device.availability}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {device.capabilities.map(cap => (
                          <Badge key={cap} variant="outline" className="text-xs">
                            {cap}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="groups" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Device Groups ({deviceGroups.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {deviceGroups.map(group => (
                    <div key={group.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{group.name}</h3>
                          <Badge variant={group.autoManaged ? 'default' : 'secondary'}>
                            {group.autoManaged ? 'Auto' : 'Manual'}
                          </Badge>
                        </div>
                        {!group.autoManaged && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteGroup(group.id)}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                      
                      <div className="text-sm text-muted-foreground mb-2">
                        {group.devices.length} devices • Type: {group.type}
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        {group.devices.slice(0, 5).map(device => (
                          <Badge key={device.entityId} variant="outline" className="text-xs">
                            {device.friendlyName}
                          </Badge>
                        ))}
                        {group.devices.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{group.devices.length - 5} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">By Domain</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(discoveryStats.byDomain)
                    .sort(([,a], [,b]) => b - a)
                    .map(([domain, count]) => (
                      <div key={domain} className="flex justify-between items-center">
                        <span className="text-sm">{domain}</span>
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">By Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(discoveryStats.byCategory)
                    .sort(([,a], [,b]) => b - a)
                    .map(([category, count]) => (
                      <div key={category} className="flex justify-between items-center">
                        <span className="text-sm">
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </span>
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">By Area</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(discoveryStats.byArea)
                    .sort(([,a], [,b]) => b - a)
                    .map(([area, count]) => (
                      <div key={area} className="flex justify-between items-center">
                        <span className="text-sm">{area}</span>
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}