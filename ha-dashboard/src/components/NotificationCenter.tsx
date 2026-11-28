import React, { useState } from 'react';
import { useAutoDiscovery } from '@/hooks/useAutoDiscovery';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Bell,
  BellSlash,
  CheckCircle,
  Gear,
  Sparkle,
  Warning,
  X,
  Brain,
  House,
  Trash
} from '@phosphor-icons/react';
import { toast } from 'sonner';

export function NotificationCenter() {
  const {
    config,
    updateConfig,
    notifications,
    unreadNotifications,
    dismissNotification,
    clearAllNotifications,
    runDiscovery,
    isRunning
  } = useAutoDiscovery();

  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_device':
        return <Sparkle className="h-4 w-4 text-blue-500" />;
      case 'device_unavailable':
        return <Warning className="h-4 w-4 text-red-500" />;
      case 'new_area':
        return <House className="h-4 w-4 text-green-500" />;
      case 'group_suggestion':
        return <Brain className="h-4 w-4 text-purple-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  // Format timestamp
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  // Handle notification action
  const handleNotificationAction = (notification: any) => {
    if (notification.type === 'new_device' && notification.entityId) {
      // Navigate to device discovery or auto-add to appropriate group
      toast.info('Device added to discovery list');
    } else if (notification.type === 'new_area' && notification.areaId) {
      // Navigate to room grouping
      toast.info('Area added to room groups');
    } else if (notification.type === 'group_suggestion') {
      // Navigate to intelligent grouping
      toast.info('View grouping suggestions');
    }
    
    dismissNotification(notification.id);
  };

  const unreadCount = unreadNotifications.length;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative"
            onClick={() => setIsOpen(true)}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-lg max-h-[80vh]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Auto-Discovery
              </DialogTitle>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(!showSettings)}
                  className="h-8 w-8 p-0"
                >
                  <Gear className="h-4 w-4" />
                </Button>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <span className="sr-only">More options</span>
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="1"/>
                        <circle cx="19" cy="12" r="1"/>
                        <circle cx="5" cy="12" r="1"/>
                      </svg>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={runDiscovery}>
                      <Sparkle className="h-4 w-4 mr-2" />
                      Run Discovery Now
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={clearAllNotifications}>
                      <Trash className="h-4 w-4 mr-2" />
                      Clear All
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4">
            {/* Settings Panel */}
            {showSettings && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Auto-Discovery Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <label className="text-sm font-medium">Enable Auto-Discovery</label>
                      <p className="text-xs text-muted-foreground">
                        Automatically discover new devices and areas
                      </p>
                    </div>
                    <Switch
                      checked={config.enabled}
                      onCheckedChange={(checked) => updateConfig({ enabled: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <label className="text-sm font-medium">Notifications</label>
                      <p className="text-xs text-muted-foreground">
                        Show notifications for discoveries
                      </p>
                    </div>
                    <Switch
                      checked={config.notifications}
                      onCheckedChange={(checked) => updateConfig({ notifications: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <label className="text-sm font-medium">Smart Grouping</label>
                      <p className="text-xs text-muted-foreground">
                        Auto-suggest device groups
                      </p>
                    </div>
                    <Switch
                      checked={config.autoGroup}
                      onCheckedChange={(checked) => updateConfig({ autoGroup: checked })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Discovery Interval</label>
                    <select
                      value={config.interval}
                      onChange={(e) => updateConfig({ interval: Number(e.target.value) })}
                      className="w-full p-2 border rounded text-sm"
                    >
                      <option value={5}>5 minutes</option>
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={60}>1 hour</option>
                      <option value={120}>2 hours</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm text-muted-foreground">
                      Status: {isRunning ? 'Running' : 'Stopped'}
                    </span>
                    <Badge variant={isRunning ? 'default' : 'secondary'}>
                      {isRunning ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Notifications List */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>Recent Discoveries</span>
                  {notifications.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {notifications.length}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {notifications.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p className="text-sm">No discoveries yet</p>
                    <p className="text-xs">
                      {config.enabled ? 'Waiting for new devices...' : 'Enable auto-discovery to get started'}
                    </p>
                  </div>
                ) : (
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-3">
                      {notifications
                        .sort((a, b) => b.timestamp - a.timestamp)
                        .map((notification, index) => (
                          <div key={notification.id}>
                            <div className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                              notification.dismissed ? 'opacity-50' : 'bg-secondary/20'
                            }`}>
                              <div className="flex-shrink-0 mt-0.5">
                                {getNotificationIcon(notification.type)}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-sm font-medium truncate">
                                    {notification.title}
                                  </h4>
                                  <div className="flex items-center gap-1 ml-2">
                                    <span className="text-xs text-muted-foreground">
                                      {formatTime(notification.timestamp)}
                                    </span>
                                    {!notification.dismissed && (
                                      <div className="w-2 h-2 bg-primary rounded-full" />
                                    )}
                                  </div>
                                </div>
                                
                                <p className="text-xs text-muted-foreground mt-1">
                                  {notification.message}
                                </p>
                                
                                {!notification.dismissed && (
                                  <div className="flex items-center gap-2 mt-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-6 text-xs"
                                      onClick={() => handleNotificationAction(notification)}
                                    >
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      View
                                    </Button>
                                    
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 w-6 p-0"
                                      onClick={() => dismissNotification(notification.id)}
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {index < notifications.length - 1 && (
                              <Separator className="my-2" />
                            )}
                          </div>
                        ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}