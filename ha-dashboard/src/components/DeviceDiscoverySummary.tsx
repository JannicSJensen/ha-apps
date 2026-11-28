import React from 'react';
import { useDeviceDiscovery } from '@/hooks/useDeviceDiscovery';
import { useAutoDiscovery } from '@/hooks/useAutoDiscovery';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Activity,
  ArrowRight,
  Bell,
  Brain,
  CheckCircle,
  Clock,
  Devices,
  Sparkle,
  Target,
  TrendingUp
} from '@phosphor-icons/react';

interface DeviceDiscoverySummaryProps {
  className?: string;
}

export function DeviceDiscoverySummary({ className }: DeviceDiscoverySummaryProps) {
  const { 
    discoveredDevices, 
    deviceGroups, 
    discoveryStats, 
    isDiscovering,
    lastDiscoveryTime 
  } = useDeviceDiscovery();

  const { 
    config, 
    unreadNotifications, 
    isRunning 
  } = useAutoDiscovery();

  const formatLastDiscovery = (timestamp: number) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const healthScore = discoveredDevices.length > 0 
    ? Math.round((discoveryStats.availableDevices / discoveredDevices.length) * 100)
    : 0;

  return (
    <div className={className}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkle className="h-5 w-5 text-primary" />
              Device Discovery Summary
            </CardTitle>
            
            <div className="flex items-center gap-2">
              {isRunning && (
                <Badge variant="secondary" className="text-xs">
                  <Activity className="h-3 w-3 mr-1" />
                  Auto-discovery active
                </Badge>
              )}
              
              {unreadNotifications.length > 0 && (
                <Badge variant="destructive" className="text-xs">
                  <Bell className="h-3 w-3 mr-1" />
                  {unreadNotifications.length} new
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {discoveredDevices.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Devices
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {healthScore}%
              </div>
              <div className="text-sm text-muted-foreground">
                Health Score
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {deviceGroups.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Smart Groups
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {Object.keys(discoveryStats.byArea).length}
              </div>
              <div className="text-sm text-muted-foreground">
                Areas
              </div>
            </div>
          </div>

          <Separator />

          {/* Status Overview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Last Discovery</span>
              </div>
              <span className="text-sm font-medium">
                {formatLastDiscovery(lastDiscoveryTime)}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">Available Devices</span>
              </div>
              <span className="text-sm font-medium">
                {discoveryStats.availableDevices} / {discoveredDevices.length}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-500" />
                <span className="text-sm">Auto-Grouping</span>
              </div>
              <Badge variant={config.autoGroup ? "default" : "secondary"}>
                {config.autoGroup ? "Enabled" : "Disabled"}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">Notifications</span>
              </div>
              <Badge variant={config.notifications ? "default" : "secondary"}>
                {config.notifications ? "Enabled" : "Disabled"}
              </Badge>
            </div>
          </div>

          {/* Top Categories */}
          {Object.keys(discoveryStats.byCategory).length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Top Device Categories</h4>
                <div className="space-y-2">
                  {Object.entries(discoveryStats.byCategory)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 3)
                    .map(([category, count]) => (
                      <div key={category} className="flex items-center justify-between">
                        <span className="text-sm capitalize">{category}</span>
                        <Badge variant="outline">{count}</Badge>
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}

          {/* Recent Activity */}
          {unreadNotifications.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Recent Activity
                </h4>
                <div className="space-y-2">
                  {unreadNotifications.slice(0, 3).map((notification, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-secondary/20 rounded">
                      <span className="text-sm">{notification.title}</span>
                      <Badge variant="outline" className="text-xs">
                        {notification.type === 'new_device' ? 'New Device' :
                         notification.type === 'new_area' ? 'New Area' :
                         notification.type === 'group_suggestion' ? 'Group Suggestion' :
                         'Alert'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Quick Actions */}
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-2"
              onClick={() => window.location.hash = '#device-discovery'}
            >
              <Devices className="h-4 w-4" />
              View All Devices
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-2"
              onClick={() => window.location.hash = '#intelligent-grouping'}
            >
              <Brain className="h-4 w-4" />
              Smart Grouping
            </Button>
            
            <Button 
              variant="outline" 
              size="sm" 
              className="flex items-center gap-2"
              onClick={() => window.location.hash = '#device-analytics'}
            >
              <Activity className="h-4 w-4" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}