import { useState, useEffect, useCallback } from 'react';
import { useHAEntities, useHAAreas } from '@/lib/ha-service';
import { useKV } from '@github/spark/hooks';
import { toast } from 'sonner';

export interface DiscoveredDevice {
  entityId: string;
  friendlyName: string;
  domain: string;
  state: string;
  attributes: Record<string, any>;
  area?: string;
  areaName?: string;
  deviceClass?: string;
  category: string;
  capabilities: string[];
  lastSeen: number;
  availability: 'available' | 'unavailable' | 'unknown';
}

export interface DeviceGroup {
  id: string;
  name: string;
  type: 'area' | 'domain' | 'device_class' | 'custom';
  devices: DiscoveredDevice[];
  autoManaged: boolean;
  color?: string;
  icon?: string;
}

export interface DiscoveryStats {
  totalDevices: number;
  availableDevices: number;
  unavailableDevices: number;
  newDevices: number;
  byDomain: Record<string, number>;
  byArea: Record<string, number>;
  byCategory: Record<string, number>;
}

// Device categorization rules
const DEVICE_CATEGORIES = {
  lighting: {
    domains: ['light', 'switch'],
    deviceClasses: ['light', 'outlet'],
    keywords: ['light', 'lamp', 'bulb', 'switch']
  },
  climate: {
    domains: ['climate', 'fan', 'humidifier'],
    deviceClasses: ['temperature', 'humidity', 'hvac'],
    keywords: ['thermostat', 'ac', 'heater', 'fan', 'humidity']
  },
  security: {
    domains: ['lock', 'alarm_control_panel', 'binary_sensor'],
    deviceClasses: ['door', 'window', 'motion', 'safety', 'security'],
    keywords: ['lock', 'alarm', 'door', 'window', 'motion', 'camera', 'sensor']
  },
  covers: {
    domains: ['cover'],
    deviceClasses: ['blind', 'curtain', 'shade', 'shutter', 'garage'],
    keywords: ['blind', 'curtain', 'shade', 'shutter', 'garage']
  },
  media: {
    domains: ['media_player', 'remote'],
    deviceClasses: ['tv', 'speaker', 'receiver'],
    keywords: ['tv', 'speaker', 'media', 'roku', 'chromecast', 'apple_tv']
  },
  sensors: {
    domains: ['sensor', 'binary_sensor'],
    deviceClasses: ['temperature', 'humidity', 'battery', 'illuminance', 'power'],
    keywords: ['sensor', 'temperature', 'humidity', 'battery', 'power']
  },
  other: {
    domains: [],
    deviceClasses: [],
    keywords: []
  }
};

export function useDeviceDiscovery() {
  const { entities, loading: entitiesLoading } = useHAEntities();
  const { areas, loading: areasLoading } = useHAAreas();
  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([]);
  const [deviceGroups, setDeviceGroups] = useKV<DeviceGroup[]>('device-groups', []);
  const [discoveryStats, setDiscoveryStats] = useState<DiscoveryStats>({
    totalDevices: 0,
    availableDevices: 0,
    unavailableDevices: 0,
    newDevices: 0,
    byDomain: {},
    byArea: {},
    byCategory: {}
  });
  const [lastDiscoveryTime, setLastDiscoveryTime] = useKV<number>('last-discovery-time', 0);
  const [isDiscovering, setIsDiscovering] = useState(false);

  // Categorize a device based on its properties
  const categorizeDevice = useCallback((entityId: string, entity: any): string => {
    const domain = entityId.split('.')[0];
    const deviceClass = entity.attributes?.device_class;
    const friendlyName = entity.attributes?.friendly_name?.toLowerCase() || '';
    
    for (const [category, rules] of Object.entries(DEVICE_CATEGORIES)) {
      if (category === 'other') continue;
      
      // Check domain match
      if (rules.domains.includes(domain)) {
        return category;
      }
      
      // Check device class match
      if (deviceClass && rules.deviceClasses.includes(deviceClass)) {
        return category;
      }
      
      // Check keyword match
      if (rules.keywords.some(keyword => friendlyName.includes(keyword))) {
        return category;
      }
    }
    
    return 'other';
  }, []);

  // Get device capabilities based on its attributes
  const getDeviceCapabilities = useCallback((entityId: string, entity: any): string[] => {
    const capabilities: string[] = [];
    const domain = entityId.split('.')[0];
    const attributes = entity.attributes || {};
    
    // Add domain-specific capabilities
    switch (domain) {
      case 'light':
        capabilities.push('on_off');
        if (attributes.brightness !== undefined) capabilities.push('brightness');
        if (attributes.color_mode) capabilities.push('color');
        if (attributes.effect_list) capabilities.push('effects');
        break;
      case 'climate':
        capabilities.push('temperature');
        if (attributes.hvac_modes) capabilities.push('mode_control');
        if (attributes.fan_modes) capabilities.push('fan_control');
        if (attributes.humidity !== undefined) capabilities.push('humidity');
        break;
      case 'cover':
        capabilities.push('open_close');
        if (attributes.current_position !== undefined) capabilities.push('position');
        if (attributes.current_tilt_position !== undefined) capabilities.push('tilt');
        break;
      case 'lock':
        capabilities.push('lock_unlock');
        if (attributes.code_format) capabilities.push('code_entry');
        break;
      case 'sensor':
        capabilities.push('monitoring');
        if (attributes.unit_of_measurement) capabilities.push('measurement');
        break;
      case 'binary_sensor':
        capabilities.push('state_detection');
        break;
      case 'switch':
        capabilities.push('on_off');
        break;
      case 'media_player':
        capabilities.push('media_control');
        if (attributes.source_list) capabilities.push('source_selection');
        if (attributes.volume_level !== undefined) capabilities.push('volume_control');
        break;
    }
    
    return capabilities;
  }, []);

  // Discover devices from Home Assistant entities
  const discoverDevices = useCallback(async () => {
    if (!entities || entitiesLoading) return;
    
    setIsDiscovering(true);
    const discovered: DiscoveredDevice[] = [];
    const stats: DiscoveryStats = {
      totalDevices: 0,
      availableDevices: 0,
      unavailableDevices: 0,
      newDevices: 0,
      byDomain: {},
      byArea: {},
      byCategory: {}
    };
    
    try {
      // Get previous discovery time to identify new devices
      const previousTime = lastDiscoveryTime || 0;
      const currentTime = Date.now();
      
      for (const [entityId, entity] of Object.entries(entities)) {
        const domain = entityId.split('.')[0];
        
        // Skip certain internal entities
        if (domain === 'automation' || domain === 'script' || domain === 'scene') {
          continue;
        }
        
        const friendlyName = entity.attributes?.friendly_name || entityId;
        const areaId = entity.attributes?.area_id;
        const areaName = areaId && areas ? areas[areaId]?.name : undefined;
        const deviceClass = entity.attributes?.device_class;
        const category = categorizeDevice(entityId, entity);
        const capabilities = getDeviceCapabilities(entityId, entity);
        const availability = entity.state === 'unavailable' ? 'unavailable' : 'available';
        
        // Check if this is a new device (simplified - in real implementation, track device registry)
        const isNewDevice = currentTime - previousTime < 24 * 60 * 60 * 1000; // Consider new if discovered in last 24h
        
        const device: DiscoveredDevice = {
          entityId,
          friendlyName,
          domain,
          state: entity.state,
          attributes: entity.attributes || {},
          area: areaId,
          areaName,
          deviceClass,
          category,
          capabilities,
          lastSeen: currentTime,
          availability
        };
        
        discovered.push(device);
        
        // Update stats
        stats.totalDevices++;
        stats.byDomain[domain] = (stats.byDomain[domain] || 0) + 1;
        stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
        
        if (areaName) {
          stats.byArea[areaName] = (stats.byArea[areaName] || 0) + 1;
        }
        
        if (availability === 'available') {
          stats.availableDevices++;
        } else {
          stats.unavailableDevices++;
        }
        
        if (isNewDevice) {
          stats.newDevices++;
        }
      }
      
      // Sort by friendly name
      discovered.sort((a, b) => a.friendlyName.localeCompare(b.friendlyName));
      
      setDiscoveredDevices(discovered);
      setDiscoveryStats(stats);
      setLastDiscoveryTime(currentTime);
      
      // Auto-create groups based on areas and categories
      await autoCreateGroups(discovered);
      
      toast.success(`Discovered ${discovered.length} devices`);
      
    } catch (error) {
      console.error('Device discovery failed:', error);
      toast.error('Failed to discover devices');
    } finally {
      setIsDiscovering(false);
    }
  }, [entities, entitiesLoading, areas, categorizeDevice, getDeviceCapabilities, lastDiscoveryTime, setLastDiscoveryTime]);

  // Auto-create device groups
  const autoCreateGroups = useCallback(async (devices: DiscoveredDevice[]) => {
    const newGroups: DeviceGroup[] = [];
    
    // Group by area
    const devicesByArea = devices.reduce((acc, device) => {
      if (device.area && device.areaName) {
        if (!acc[device.area]) {
          acc[device.area] = [];
        }
        acc[device.area].push(device);
      }
      return acc;
    }, {} as Record<string, DiscoveredDevice[]>);
    
    // Create area-based groups
    for (const [areaId, areaDevices] of Object.entries(devicesByArea)) {
      const areaName = areaDevices[0]?.areaName || areaId;
      newGroups.push({
        id: `area-${areaId}`,
        name: areaName,
        type: 'area',
        devices: areaDevices,
        autoManaged: true,
        icon: 'house'
      });
    }
    
    // Group by category
    const devicesByCategory = devices.reduce((acc, device) => {
      if (!acc[device.category]) {
        acc[device.category] = [];
      }
      acc[device.category].push(device);
      return acc;
    }, {} as Record<string, DiscoveredDevice[]>);
    
    // Create category-based groups
    for (const [category, categoryDevices] of Object.entries(devicesByCategory)) {
      if (category === 'other' || categoryDevices.length === 0) continue;
      
      newGroups.push({
        id: `category-${category}`,
        name: category.charAt(0).toUpperCase() + category.slice(1),
        type: 'domain',
        devices: categoryDevices,
        autoManaged: true,
        icon: getCategoryIcon(category)
      });
    }
    
    // Update device groups, preserving any manual groups
    setDeviceGroups(currentGroups => {
      const manualGroups = currentGroups.filter(g => !g.autoManaged);
      return [...manualGroups, ...newGroups];
    });
    
  }, [setDeviceGroups]);

  // Get icon for category
  const getCategoryIcon = (category: string): string => {
    const icons = {
      lighting: 'lightbulb',
      climate: 'thermometer',
      security: 'shield',
      covers: 'window',
      media: 'speaker-high',
      sensors: 'gauge',
      other: 'gear'
    };
    return icons[category] || 'gear';
  };

  // Create custom group
  const createCustomGroup = useCallback((name: string, deviceIds: string[]) => {
    const groupDevices = discoveredDevices.filter(d => deviceIds.includes(d.entityId));
    
    const newGroup: DeviceGroup = {
      id: `custom-${Date.now()}`,
      name,
      type: 'custom',
      devices: groupDevices,
      autoManaged: false
    };
    
    setDeviceGroups(current => [...current, newGroup]);
    toast.success(`Created custom group: ${name}`);
  }, [discoveredDevices, setDeviceGroups]);

  // Delete group
  const deleteGroup = useCallback((groupId: string) => {
    setDeviceGroups(current => current.filter(g => g.id !== groupId));
    toast.success('Group deleted');
  }, [setDeviceGroups]);

  // Get devices by filter
  const getDevicesByFilter = useCallback((filter: {
    domain?: string;
    category?: string;
    area?: string;
    availability?: 'available' | 'unavailable';
    capabilities?: string[];
  }) => {
    return discoveredDevices.filter(device => {
      if (filter.domain && device.domain !== filter.domain) return false;
      if (filter.category && device.category !== filter.category) return false;
      if (filter.area && device.area !== filter.area) return false;
      if (filter.availability && device.availability !== filter.availability) return false;
      if (filter.capabilities && !filter.capabilities.every(cap => device.capabilities.includes(cap))) return false;
      return true;
    });
  }, [discoveredDevices]);

  // Run discovery on component mount and when entities change
  useEffect(() => {
    if (entities && !entitiesLoading && !areasLoading) {
      discoverDevices();
    }
  }, [entities, entitiesLoading, areasLoading, discoverDevices]);

  return {
    discoveredDevices,
    deviceGroups,
    discoveryStats,
    isDiscovering,
    lastDiscoveryTime,
    discoverDevices,
    createCustomGroup,
    deleteGroup,
    getDevicesByFilter,
    loading: entitiesLoading || areasLoading
  };
}