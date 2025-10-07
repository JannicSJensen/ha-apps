// Import from our JavaScript wrapper to avoid TypeScript import issues
import {
  callService,
  createConnection,
  createLongLivedTokenAuth,
  subscribeConfig,
  subscribeEntities,
  subscribeServices
} from './ha-wrapper.js';

// Define types manually to avoid import issues
export interface Auth {
  wsUrl: string;
  accessToken: string;
}

export interface Connection {
  addEventListener: (event: string, callback: (data: any) => void) => void;
  sendMessagePromise: (message: any) => Promise<any>;
  close: () => void;
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  context: {
    id: string;
    parent_id?: string;
    user_id?: string;
  };
  last_changed: string;
  last_updated: string;
}

export interface HassEntities {
  [entity_id: string]: HassEntity;
}

export interface HassConfig {
  latitude: number;
  longitude: number;
  elevation: number;
  unit_system: {
    length: string;
    mass: string;
    pressure: string;
    temperature: string;
    volume: string;
  };
  location_name: string;
  time_zone: string;
  components: string[];
  config_dir: string;
  whitelist_external_dirs: string[];
  allowlist_external_dirs: string[];
  allowlist_external_urls: string[];
  version: string;
  config_source: string;
  safe_mode: boolean;
  state: string;
  external_url?: string;
  internal_url?: string;
}

export interface HassServices {
  [domain: string]: {
    [service: string]: {
      name?: string;
      description?: string;
      fields?: Record<string, any>;
      target?: any;
    };
  };
}

export interface HassEvents {
  [event_type: string]: any;
}
import { useKV } from '@github/spark/hooks';
import { useState, useEffect } from 'react';

interface ConnectionState {
  connected: boolean;
  reconnecting: boolean;
  error: string | null;
}

// Singleton connection instance
let connection: Connection | null = null;
let connectionSubscribers: Set<() => void> = new Set();

// Function to get or create the connection
export async function getConnection(url: string, token: string): Promise<Connection> {
  if (connection) return connection;

  try {
    console.log('Creating Home Assistant connection:', { url, tokenLength: token ? token.length : 0 });
    
    // Add timeout and retry logic
    const auth = createLongLivedTokenAuth(url, token);
    const connectionPromise = createConnection({ auth });
    
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Connection timeout after 30 seconds')), 30000);
    });
    
    connection = await Promise.race([connectionPromise, timeoutPromise]);
    
    console.log('Home Assistant connection established successfully');
    
    // Add connection error handler
    connection.addEventListener("error", (error) => {
      console.error('Home Assistant connection error:', error);
      connection = null;
    });
    
    connection.addEventListener("close", () => {
      console.log('Home Assistant connection closed');
      connection = null;
    });
    
    // Notify all subscribers when connection is established
    connectionSubscribers.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Error in connection subscriber callback:', error);
      }
    });
    
    return connection;
  } catch (error) {
    console.error("Failed to connect to Home Assistant:", error);
    connection = null;
    throw error;
  }
}

// Function to disconnect
export function disconnect() {
  console.log('Disconnecting from Home Assistant');
  if (connection) {
    connection.close();
    connection = null;
    console.log('Home Assistant connection closed');
  }
}

// React hook for connection state
export function useHAConnection() {
  const [config, setConfig] = useKV('ha-connection-config', {
    url: '',
    token: ''
  });
  const [connectionState, setConnectionState] = useState<ConnectionState>({
    connected: false,
    reconnecting: false,
    error: null
  });

  // Check if we have credentials
  const hasCredentials = Boolean(config?.url && config?.token);

  const updateConnectionConfig = async (url: string, token: string) => {
    try {
      console.log('Updating connection config:', { url: url ? 'set' : 'empty', token: token ? 'set' : 'empty' });
      
      // Validate inputs
      if (!url || !token) {
        throw new Error('URL and token are required');
      }

      setConfig({ url, token });
      
      // Disconnect existing connection if any
      if (connection) {
        console.log('Disconnecting existing connection');
        disconnect();
      }

      // Attempt to connect with new credentials
      setConnectionState({
        connected: false,
        reconnecting: true,
        error: null
      });

      console.log('Attempting to connect to Home Assistant...');
      await getConnection(url, token);
      
      console.log('Connection successful!');
      setConnectionState({
        connected: true,
        reconnecting: false,
        error: null
      });

      return true;
    } catch (error) {
      console.error('Connection failed:', error);
      setConnectionState({
        connected: false,
        reconnecting: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      
      return false;
    }
  };

  // Try to connect on initial load
  useEffect(() => {
    let mounted = true;
    let timeoutId: NodeJS.Timeout;
    
    if (config.url && config.token && !connection) {
      console.log('Attempting auto-connection with stored credentials');
      setConnectionState(prev => ({ ...prev, reconnecting: true }));
      
      // Add delay to prevent rapid retries
      timeoutId = setTimeout(() => {
        if (!mounted) return;
        
        getConnection(config.url, config.token)
          .then(() => {
            if (mounted) {
              console.log('Auto-connection successful');
              setConnectionState({
                connected: true,
                reconnecting: false,
                error: null
              });
            }
          })
          .catch(error => {
            if (mounted) {
              console.error('Auto-connection failed:', error);
              setConnectionState({
                connected: false,
                reconnecting: false,
                error: error instanceof Error ? error.message : 'Unknown error'
              });
            }
          });
      }, 100); // Small delay to prevent immediate retry loops
    } else if (connection) {
      // If connection already exists, update state
      setConnectionState({
        connected: true,
        reconnecting: false,
        error: null
      });
    } else if (!config.url || !config.token) {
      // Clear connection state if no credentials
      setConnectionState({
        connected: false,
        reconnecting: false,
        error: null
      });
    }

    return () => {
      mounted = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [config.url, config.token]); // Only depend on config changes

  const disconnectHA = () => {
    disconnect();
    setConfig({ url: '', token: '' });
    setConnectionState({
      connected: false,
      reconnecting: false,
      error: null
    });
  };

  return {
    connectionState,
    updateConnectionConfig,
    disconnectHA,
    hasCredentials: !!(config.url && config.token)
  };
}

// React hook for entities
export function useHAEntities() {
  const [entities, setEntities] = useState<HassEntities | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [subscribed, setSubscribed] = useState<boolean>(false);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let mounted = true;

    const subscribeToEntities = () => {
      if (!connection || subscribed) {
        if (!connection) setLoading(false);
        return;
      }

      console.log('Subscribing to entities...');
      setLoading(true);
      setSubscribed(true);

      try {
        unsubscribe = subscribeEntities(connection, (entities) => {
          if (mounted) {
            console.log('Entities updated:', Object.keys(entities).length);
            setEntities(entities);
            setLoading(false);
          }
        });
      } catch (error) {
        console.error('Failed to subscribe to entities:', error);
        if (mounted) {
          setLoading(false);
          setSubscribed(false);
        }
      }
    };

    // Subscribe immediately if connected
    subscribeToEntities();

    // Subscribe to connection events
    const connectionListener = () => {
      setSubscribed(false);
      subscribeToEntities();
    };
    
    connectionSubscribers.add(connectionListener);

    return () => {
      mounted = false;
      if (unsubscribe) {
        console.log('Unsubscribing from entities');
        unsubscribe();
      }
      connectionSubscribers.delete(connectionListener);
      setSubscribed(false);
    };
  }, []); // Empty dependency array to prevent loops

  return { entities, loading };
}

// React hook for specific entity
export function useHAEntity(entityId: string) {
  const { entities, loading } = useHAEntities();
  const [entity, setEntity] = useState<HassEntity | null>(null);

  useEffect(() => {
    if (entities && entityId) {
      setEntity(entities[entityId] || null);
    }
  }, [entities, entityId]);

  return { entity, loading };
}

// React hook for services
export function useHAServices() {
  const [services, setServices] = useState<HassServices | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [subscribed, setSubscribed] = useState<boolean>(false);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let mounted = true;

    const subscribeToServices = () => {
      if (!connection || subscribed) {
        if (!connection) setLoading(false);
        return;
      }

      console.log('Subscribing to services...');
      setLoading(true);
      setSubscribed(true);

      try {
        unsubscribe = subscribeServices(connection, (services) => {
          if (mounted) {
            console.log('Services updated');
            setServices(services);
            setLoading(false);
          }
        });
      } catch (error) {
        console.error('Failed to subscribe to services:', error);
        if (mounted) {
          setLoading(false);
          setSubscribed(false);
        }
      }
    };

    // Subscribe immediately if connected
    subscribeToServices();

    // Subscribe to connection events
    const connectionListener = () => {
      setSubscribed(false);
      subscribeToServices();
    };
    
    connectionSubscribers.add(connectionListener);

    return () => {
      mounted = false;
      if (unsubscribe) {
        console.log('Unsubscribing from services');
        unsubscribe();
      }
      connectionSubscribers.delete(connectionListener);
      setSubscribed(false);
    };
  }, []); // Empty dependency array

  return { services, loading };
}

// React hook for Home Assistant config
export function useHAConfig() {
  const [config, setConfig] = useState<HassConfig & { areas?: Record<string, { name: string }> } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [subscribed, setSubscribed] = useState<boolean>(false);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let mounted = true;

    const subscribeToConfig = () => {
      if (!connection || subscribed) {
        if (!connection) setLoading(false);
        return;
      }

      console.log('Subscribing to config...');
      setLoading(true);
      setSubscribed(true);

      try {
        unsubscribe = subscribeConfig(connection, (config) => {
          if (mounted) {
            console.log('Config updated');
            setConfig(config);
            setLoading(false);
          }
        });
      } catch (error) {
        console.error('Failed to subscribe to config:', error);
        if (mounted) {
          setLoading(false);
          setSubscribed(false);
        }
      }
    };

    // Subscribe immediately if connected
    subscribeToConfig();

    // Subscribe to connection events
    const connectionListener = () => {
      setSubscribed(false);
      subscribeToConfig();
    };
    
    connectionSubscribers.add(connectionListener);

    return () => {
      mounted = false;
      if (unsubscribe) {
        console.log('Unsubscribing from config');
        unsubscribe();
      }
      connectionSubscribers.delete(connectionListener);
      setSubscribed(false);
    };
  }, []); // Empty dependency array

  return { config, loading };
}

// React hook for Home Assistant areas with device associations
export function useHAAreas() {
  const [areas, setAreas] = useState<Record<string, { name: string; area_id: string; aliases?: string[] }> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAreas = async () => {
      if (!connection) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const result = await connection.sendMessagePromise({
          type: 'config/area_registry/list'
        });
        
        // Convert array to record for easier access
        const areasRecord: Record<string, { name: string; area_id: string; aliases?: string[] }> = {};
        
        if (Array.isArray(result)) {
          result.forEach((area: any) => {
            areasRecord[area.area_id] = {
              name: area.name,
              area_id: area.area_id,
              aliases: area.aliases || []
            };
          });
        }
        
        setAreas(areasRecord);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch areas:', error);
        setAreas({});
        setLoading(false);
      }
    };

    // Fetch immediately if connected
    fetchAreas();

    // Subscribe to connection events
    const connectionListener = () => {
      fetchAreas();
    };
    
    connectionSubscribers.add(connectionListener);

    return () => {
      connectionSubscribers.delete(connectionListener);
    };
  }, []);

  return { areas, loading };
}

// React hook for device registry to map devices to areas
export function useHADeviceRegistry() {
  const [deviceRegistry, setDeviceRegistry] = useState<Record<string, { area_id: string | null; name: string; id: string }> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDeviceRegistry = async () => {
      if (!connection) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const result = await connection.sendMessagePromise({
          type: 'config/device_registry/list'
        });
        
        const deviceRecord: Record<string, { area_id: string | null; name: string; id: string }> = {};
        
        if (Array.isArray(result)) {
          result.forEach((device: any) => {
            deviceRecord[device.id] = {
              area_id: device.area_id,
              name: device.name_by_user || device.name,
              id: device.id
            };
          });
        }
        
        setDeviceRegistry(deviceRecord);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch device registry:', error);
        setDeviceRegistry({});
        setLoading(false);
      }
    };

    // Fetch immediately if connected
    fetchDeviceRegistry();

    // Subscribe to connection events
    const connectionListener = () => {
      fetchDeviceRegistry();
    };
    
    connectionSubscribers.add(connectionListener);

    return () => {
      connectionSubscribers.delete(connectionListener);
    };
  }, []);

  return { deviceRegistry, loading };
}

// React hook for entity registry to map entities to devices
export function useHAEntityRegistry() {
  const [entityRegistry, setEntityRegistry] = useState<Record<string, { device_id: string | null; area_id: string | null; entity_id: string }> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchEntityRegistry = async () => {
      if (!connection) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const result = await connection.sendMessagePromise({
          type: 'config/entity_registry/list'
        });
        
        const entityRecord: Record<string, { device_id: string | null; area_id: string | null; entity_id: string }> = {};
        
        if (Array.isArray(result)) {
          result.forEach((entity: any) => {
            entityRecord[entity.entity_id] = {
              device_id: entity.device_id,
              area_id: entity.area_id,
              entity_id: entity.entity_id
            };
          });
        }
        
        setEntityRegistry(entityRecord);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch entity registry:', error);
        setEntityRegistry({});
        setLoading(false);
      }
    };

    // Fetch immediately if connected
    fetchEntityRegistry();

    // Subscribe to connection events
    const connectionListener = () => {
      fetchEntityRegistry();
    };
    
    connectionSubscribers.add(connectionListener);

    return () => {
      connectionSubscribers.delete(connectionListener);
    };
  }, []);

  return { entityRegistry, loading };
}

// React hook for calling Home Assistant services
export function useHAService() {
  const callService = async (
    domain: string,
    service: string,
    entityId?: string,
    serviceData?: Record<string, any>
  ) => {
    if (!connection) {
      throw new Error('Not connected to Home Assistant');
    }

    const target = entityId ? { entity_id: entityId } : undefined;
    return callHAService(domain, service, serviceData, target);
  };

  return { callService };
}

// Function to call a Home Assistant service
export async function callHAService(
  domain: string,
  service: string,
  serviceData?: Record<string, any>,
  target?: {
    entity_id?: string | string[];
    device_id?: string | string[];
    area_id?: string | string[];
  }
) {
  if (!connection) {
    throw new Error('Not connected to Home Assistant');
  }

  return callService(connection, domain, service, serviceData, target);
}

// Function to get entity picture URL (especially for cameras)
export function getHAEntityPicture(entityId: string, baseUrl: string, cacheBuster?: string): string | null {
  if (!baseUrl) {
    return null;
  }
  
  // Build the camera proxy URL
  const normalizedUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  let url = `${normalizedUrl}/api/camera_proxy/${entityId}`;
  
  // Add cache buster if provided
  if (cacheBuster) {
    url += `?${cacheBuster}`;
  }
  
  return url;
}