import React, { useMemo } from 'react';
import { useDeviceDiscovery } from '@/hooks/useDeviceDiscovery';
import { useAutoDiscovery } from '@/hooks/useAutoDiscovery';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  AlertTriangle,
  Target,
  Clock,
  Database
} from '@phosphor-icons/react';

export function DeviceAnalytics() {
  const { discoveredDevices, deviceGroups, discoveryStats } = useDeviceDiscovery();
  const { notifications, config: autoConfig } = useAutoDiscovery();

  // Calculate device health metrics
  const deviceHealthMetrics = useMemo(() => {
    const total = discoveredDevices.length;
    const available = discoveredDevices.filter(d => d.availability === 'available').length;
    const unavailable = discoveredDevices.filter(d => d.availability === 'unavailable').length;
    const healthScore = total > 0 ? (available / total) * 100 : 0;

    return {
      total,
      available,
      unavailable,
      healthScore: Math.round(healthScore)
    };
  }, [discoveredDevices]);

  // Calculate recent activity trends
  const activityTrends = useMemo(() => {
    const now = Date.now();
    const last24h = now - (24 * 60 * 60 * 1000);
    const last7d = now - (7 * 24 * 60 * 60 * 1000);

    const recentNotifications = notifications.filter(n => n.timestamp > last24h);
    const weeklyNotifications = notifications.filter(n => n.timestamp > last7d);

    const newDevices24h = recentNotifications.filter(n => n.type === 'new_device').length;
    const newDevices7d = weeklyNotifications.filter(n => n.type === 'new_device').length;

    return {
      dailyNewDevices: newDevices24h,
      weeklyNewDevices: newDevices7d,
      totalNotifications: notifications.length,
      criticalIssues: notifications.filter(n => n.type === 'device_unavailable').length
    };
  }, [notifications]);

  // Calculate automation readiness score
  const automationReadiness = useMemo(() => {
    let score = 0;
    let maxScore = 100;

    // Device grouping (30 points)
    const groupedDevices = deviceGroups.reduce((acc, group) => acc + group.devices.length, 0);
    const groupingScore = Math.min(30, (groupedDevices / discoveredDevices.length) * 30);
    score += groupingScore;

    // Device availability (25 points)
    const availabilityScore = (deviceHealthMetrics.available / Math.max(1, deviceHealthMetrics.total)) * 25;
    score += availabilityScore;

    // Area coverage (20 points)
    const devicesByArea = discoveredDevices.reduce((acc, device) => {
      if (device.area) {
        acc.add(device.area);
      }
      return acc;
    }, new Set());
    const areaCoverageScore = Math.min(20, (devicesByArea.size / Math.max(1, devicesByArea.size)) * 20);
    score += areaCoverageScore;

    // Device diversity (15 points)
    const deviceDomains = new Set(discoveredDevices.map(d => d.domain));
    const diversityScore = Math.min(15, (deviceDomains.size / 10) * 15);
    score += diversityScore;

    // Auto-discovery setup (10 points)
    const autoDiscoveryScore = autoConfig.enabled ? 10 : 0;
    score += autoDiscoveryScore;

    return {
      score: Math.round(score),
      maxScore,
      percentage: Math.round((score / maxScore) * 100),
      breakdown: {
        grouping: Math.round(groupingScore),
        availability: Math.round(availabilityScore),
        coverage: Math.round(areaCoverageScore),
        diversity: Math.round(diversityScore),
        autoDiscovery: autoDiscoveryScore
      }
    };
  }, [deviceGroups, discoveredDevices, deviceHealthMetrics, autoConfig]);

  // Get most active device categories
  const topCategories = useMemo(() => {
    const categoryStats = Object.entries(discoveryStats.byCategory)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return categoryStats;
  }, [discoveryStats]);

  // Get automation potential insights
  const automationInsights = useMemo(() => {
    const insights = [];

    // Check for ungrouped devices
    const ungroupedDevices = discoveredDevices.filter(device => 
      !deviceGroups.some(group => group.devices.some(d => d.entityId === device.entityId))
    );

    if (ungroupedDevices.length > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Ungrouped Devices',
        description: `${ungroupedDevices.length} devices could be grouped for better automation`,
        icon: <Target className="h-4 w-4 text-blue-500" />,
        priority: 'medium'
      });
    }

    // Check for areas without devices
    const areasWithDevices = new Set(discoveredDevices.map(d => d.area).filter(Boolean));
    const totalAreas = new Set(discoveredDevices.map(d => d.area).filter(Boolean)).size;
    
    if (totalAreas > areasWithDevices.size) {
      insights.push({
        type: 'warning',
        title: 'Incomplete Area Coverage',
        description: 'Some areas have no devices assigned',
        icon: <AlertTriangle className="h-4 w-4 text-yellow-500" />,
        priority: 'low'
      });
    }

    // Check for critical devices that are unavailable
    const criticalUnavailable = discoveredDevices.filter(device => 
      device.availability === 'unavailable' && 
      ['alarm_control_panel', 'lock', 'climate'].includes(device.domain)
    );

    if (criticalUnavailable.length > 0) {
      insights.push({
        type: 'critical',
        title: 'Critical Devices Offline',
        description: `${criticalUnavailable.length} critical devices are unavailable`,
        icon: <AlertTriangle className="h-4 w-4 text-red-500" />,
        priority: 'high'
      });
    }

    return insights.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }, [discoveredDevices, deviceGroups]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Device Analytics
          </h2>
          <p className="text-muted-foreground mt-1">
            Insights and trends from your device discovery
          </p>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Device Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deviceHealthMetrics.healthScore}%</div>
            <div className="text-xs text-muted-foreground mt-1">
              {deviceHealthMetrics.available}/{deviceHealthMetrics.total} devices online
            </div>
            <Progress value={deviceHealthMetrics.healthScore} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Automation Ready
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{automationReadiness.percentage}%</div>
            <div className="text-xs text-muted-foreground mt-1">
              {automationReadiness.score}/{automationReadiness.maxScore} points
            </div>
            <Progress value={automationReadiness.percentage} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activityTrends.dailyNewDevices}</div>
            <div className="text-xs text-muted-foreground mt-1">
              New devices (24h)
            </div>
            <div className="text-xs text-muted-foreground">
              {activityTrends.weeklyNewDevices} this week
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Database className="h-4 w-4" />
              Device Groups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deviceGroups.length}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Total groups created
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Device Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(discoveryStats.byDomain)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 8)
                    .map(([domain, count]) => (
                      <div key={domain} className="flex items-center justify-between">
                        <span className="text-sm capitalize">{domain}</span>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={(count / discoveryStats.totalDevices) * 100} 
                            className="h-2 w-20"
                          />
                          <Badge variant="outline">{count}</Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Room Coverage</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(discoveryStats.byArea)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 8)
                    .map(([area, count]) => (
                      <div key={area} className="flex items-center justify-between">
                        <span className="text-sm">{area}</span>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={(count / discoveryStats.totalDevices) * 100} 
                            className="h-2 w-20"
                          />
                          <Badge variant="outline">{count}</Badge>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Top Device Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topCategories.map(({ category, count }) => (
                  <div key={category} className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
                    <div>
                      <div className="font-medium capitalize">{category}</div>
                      <div className="text-sm text-muted-foreground">
                        {count} devices • {Math.round((count / discoveryStats.totalDevices) * 100)}% of total
                      </div>
                    </div>
                    <Badge variant="secondary">{count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Automation Readiness Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Device Grouping</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(automationReadiness.breakdown.grouping / 30) * 100} className="h-2 w-20" />
                    <span className="text-sm">{automationReadiness.breakdown.grouping}/30</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Device Availability</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(automationReadiness.breakdown.availability / 25) * 100} className="h-2 w-20" />
                    <span className="text-sm">{automationReadiness.breakdown.availability}/25</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Area Coverage</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(automationReadiness.breakdown.coverage / 20) * 100} className="h-2 w-20" />
                    <span className="text-sm">{automationReadiness.breakdown.coverage}/20</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Device Diversity</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(automationReadiness.breakdown.diversity / 15) * 100} className="h-2 w-20" />
                    <span className="text-sm">{automationReadiness.breakdown.diversity}/15</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Auto-Discovery Setup</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(automationReadiness.breakdown.autoDiscovery / 10) * 100} className="h-2 w-20" />
                    <span className="text-sm">{automationReadiness.breakdown.autoDiscovery}/10</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Automation Insights</CardTitle>
            </CardHeader>
            <CardContent>
              {automationInsights.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>No insights available</p>
                  <p className="text-sm">Your setup looks great!</p>
                </div>
              ) : (
                <ScrollArea className="h-[300px]">
                  <div className="space-y-4">
                    {automationInsights.map((insight, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-secondary/20 rounded-lg">
                        <div className="flex-shrink-0 mt-0.5">
                          {insight.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-sm">{insight.title}</h4>
                            <Badge 
                              variant={insight.priority === 'high' ? 'destructive' : 
                                      insight.priority === 'medium' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {insight.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{insight.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}