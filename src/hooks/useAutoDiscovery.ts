import { useEffect, useRef } from 'react';
import { useHAEntities, useHAAreas } from '@/lib/ha-service';
import { useKV } from '@github/spark/hooks';
import { toast } from 'sonner';

interface AutoDiscoveryConfig {
  enabled: boolean;
  interval: number; // in minutes
  notifications: boolean;
  autoGroup: boolean;
  categories: string[];
}

interface DiscoveryNotification {
  id: string;
  type: 'new_device' | 'device_unavailable' | 'new_area' | 'group_suggestion';
  title: string;
  message: string;
  timestamp: number;
  entityId?: string;
  areaId?: string;
  dismissed?: boolean;
}

export function useAutoDiscovery() {
  const { entities, loading: entitiesLoading } = useHAEntities();
  const { areas, loading: areasLoading } = useHAAreas();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Auto-discovery configuration
  const [config, setConfig] = useKV<AutoDiscoveryConfig>('auto-discovery-config', {
    enabled: true,
    interval: 30, // 30 minutes
    notifications: true,
    autoGroup: true,
    categories: ['lighting', 'climate', 'security', 'covers', 'media']
  });

  // Keep track of known devices and areas
  const [knownDevices, setKnownDevices] = useKV<Set<string>>('known-devices', new Set());
  const [knownAreas, setKnownAreas] = useKV<Set<string>>('known-areas', new Set());
  const [notifications, setNotifications] = useKV<DiscoveryNotification[]>('discovery-notifications', []);

  // Auto-discovery function
  const runDiscovery = async () => {
    if (!config.enabled || entitiesLoading || areasLoading || !entities || !areas) {
      return;
    }

    const newNotifications: DiscoveryNotification[] = [];
    const currentTime = Date.now();

    // Check for new devices
    const currentDevices = new Set(Object.keys(entities));
    const newDevices = [...currentDevices].filter(deviceId => !knownDevices.has(deviceId));
    
    if (newDevices.length > 0) {
      // Filter out system entities
      const significantNewDevices = newDevices.filter(deviceId => {
        const domain = deviceId.split('.')[0];
        return !['automation', 'script', 'scene', 'input_boolean', 'input_select', 'input_number', 'input_text', 'input_datetime'].includes(domain);
      });

      if (significantNewDevices.length > 0) {
        for (const deviceId of significantNewDevices) {
          const entity = entities[deviceId];
          const friendlyName = entity?.attributes?.friendly_name || deviceId;
          
          newNotifications.push({
            id: `new-device-${deviceId}-${currentTime}`,
            type: 'new_device',
            title: 'New Device Discovered',
            message: `${friendlyName} has been discovered`,
            timestamp: currentTime,
            entityId: deviceId
          });
        }

        // Update known devices
        setKnownDevices(new Set([...knownDevices, ...significantNewDevices]));
      }
    }

    // Check for new areas
    const currentAreas = new Set(Object.keys(areas));
    const newAreas = [...currentAreas].filter(areaId => !knownAreas.has(areaId));
    
    if (newAreas.length > 0) {
      for (const areaId of newAreas) {
        const area = areas[areaId];
        
        newNotifications.push({
          id: `new-area-${areaId}-${currentTime}`,
          type: 'new_area',
          title: 'New Area Discovered',
          message: `Area "${area.name}" has been discovered`,
          timestamp: currentTime,
          areaId: areaId
        });
      }

      // Update known areas
      setKnownAreas(new Set([...knownAreas, ...newAreas]));
    }

    // Check for unavailable devices
    const unavailableDevices = Object.entries(entities)
      .filter(([_, entity]) => entity.state === 'unavailable')
      .map(([entityId]) => entityId);

    if (unavailableDevices.length > 0) {
      const criticalUnavailable = unavailableDevices.filter(deviceId => {
        const domain = deviceId.split('.')[0];
        return ['alarm_control_panel', 'lock', 'climate'].includes(domain);
      });

      if (criticalUnavailable.length > 0) {
        newNotifications.push({
          id: `critical-unavailable-${currentTime}`,
          type: 'device_unavailable',
          title: 'Critical Devices Unavailable',
          message: `${criticalUnavailable.length} critical devices are unavailable`,
          timestamp: currentTime
        });
      }
    }

    // Generate grouping suggestions for new devices
    if (config.autoGroup && newDevices.length > 0) {
      const groupSuggestions = generateGroupSuggestions(newDevices, entities, areas);
      
      for (const suggestion of groupSuggestions) {
        newNotifications.push({
          id: `group-suggestion-${suggestion.id}-${currentTime}`,
          type: 'group_suggestion',
          title: 'Smart Grouping Suggestion',
          message: suggestion.message,
          timestamp: currentTime
        });
      }
    }

    // Add notifications if there are any
    if (newNotifications.length > 0 && config.notifications) {
      setNotifications(prev => [...prev, ...newNotifications]);
      
      // Show toast notifications for the most important ones
      newNotifications.slice(0, 3).forEach(notification => {
        if (notification.type === 'new_device') {
          toast.info(notification.title, { description: notification.message });
        } else if (notification.type === 'device_unavailable') {
          toast.error(notification.title, { description: notification.message });
        } else if (notification.type === 'new_area') {
          toast.success(notification.title, { description: notification.message });
        }
      });
    }
  };

  // Generate intelligent grouping suggestions
  const generateGroupSuggestions = (newDevices: string[], entities: any, areas: any) => {
    const suggestions: Array<{id: string, message: string}> = [];

    // Group by area
    const devicesByArea = new Map<string, string[]>();
    newDevices.forEach(deviceId => {
      const entity = entities[deviceId];
      const areaId = entity?.attributes?.area_id;
      if (areaId && areas[areaId]) {
        if (!devicesByArea.has(areaId)) {
          devicesByArea.set(areaId, []);
        }
        devicesByArea.get(areaId)!.push(deviceId);
      }
    });

    // Suggest area-based groups
    devicesByArea.forEach((devices, areaId) => {
      if (devices.length >= 2) {
        const areaName = areas[areaId]?.name || areaId;
        suggestions.push({
          id: `area-${areaId}`,
          message: `Consider grouping ${devices.length} new devices in ${areaName}`
        });
      }
    });

    // Group by device type
    const devicesByType = new Map<string, string[]>();
    newDevices.forEach(deviceId => {
      const domain = deviceId.split('.')[0];
      if (!devicesByType.has(domain)) {
        devicesByType.set(domain, []);
      }
      devicesByType.get(domain)!.push(deviceId);
    });

    // Suggest type-based groups
    devicesByType.forEach((devices, domain) => {
      if (devices.length >= 2) {
        suggestions.push({
          id: `type-${domain}`,
          message: `Consider grouping ${devices.length} new ${domain} devices`
        });
      }
    });

    return suggestions;
  };

  // Start/stop auto-discovery
  const startAutoDiscovery = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (config.enabled) {
      // Run immediately
      runDiscovery();
      
      // Then run at specified interval
      intervalRef.current = setInterval(runDiscovery, config.interval * 60 * 1000);
    }
  };

  const stopAutoDiscovery = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Update configuration
  const updateConfig = (newConfig: Partial<AutoDiscoveryConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  // Dismiss notification
  const dismissNotification = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => 
        n.id === notificationId ? { ...n, dismissed: true } : n
      )
    );
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Get unread notifications
  const getUnreadNotifications = () => {
    return notifications.filter(n => !n.dismissed);
  };

  // Initialize auto-discovery
  useEffect(() => {
    if (config.enabled && !entitiesLoading && !areasLoading) {
      startAutoDiscovery();
    }

    return () => {
      stopAutoDiscovery();
    };
  }, [config.enabled, config.interval, entitiesLoading, areasLoading]);

  // Initial discovery setup
  useEffect(() => {
    if (entities && knownDevices.size === 0) {
      // Initialize known devices list
      const deviceIds = Object.keys(entities).filter(deviceId => {
        const domain = deviceId.split('.')[0];
        return !['automation', 'script', 'scene', 'input_boolean', 'input_select', 'input_number', 'input_text', 'input_datetime'].includes(domain);
      });
      setKnownDevices(new Set(deviceIds));
    }
  }, [entities, knownDevices.size]);

  useEffect(() => {
    if (areas && knownAreas.size === 0) {
      // Initialize known areas list
      setKnownAreas(new Set(Object.keys(areas)));
    }
  }, [areas, knownAreas.size]);

  return {
    config,
    updateConfig,
    notifications,
    unreadNotifications: getUnreadNotifications(),
    dismissNotification,
    clearAllNotifications,
    runDiscovery,
    startAutoDiscovery,
    stopAutoDiscovery,
    isRunning: !!intervalRef.current
  };
}