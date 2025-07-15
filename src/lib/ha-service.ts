import {
  Auth,
  callService,
  Connection,
  createConnection,
  createLongLivedTokenAuth,
  HassConfig,
  HassEntities,
  HassEntity,
  HassEvents,
  HassServices,
  subscribeConfig,
  subscribeEntities,
  subscribeServices
} from 'home-assistant-js-websocket';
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
    const auth = createLongLivedTokenAuth(url, token);
    connection = await createConnection({ auth });
    
    // Notify all subscribers when connection is established
    connectionSubscribers.forEach(callback => callback());
    
    return connection;
  } catch (error) {
    console.error("Failed to connect to Home Assistant:", error);
    throw error;
  }
}

// Function to disconnect
export function disconnect() {
  if (connection) {
    connection.close();
    connection = null;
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

  const updateConnectionConfig = async (url: string, token: string) => {
    try {
      setConfig({ url, token });
      
      // Disconnect existing connection if any
      if (connection) {
        disconnect();
      }

      // Attempt to connect with new credentials
      setConnectionState({
        connected: false,
        reconnecting: true,
        error: null
      });

      await getConnection(url, token);
      
      setConnectionState({
        connected: true,
        reconnecting: false,
        error: null
      });

      return true;
    } catch (error) {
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
    
    if (config.url && config.token && !connection) {
      setConnectionState(prev => ({ ...prev, reconnecting: true }));
      
      getConnection(config.url, config.token)
        .then(() => {
          if (mounted) {
            setConnectionState({
              connected: true,
              reconnecting: false,
              error: null
            });
          }
        })
        .catch(error => {
          if (mounted) {
            setConnectionState({
              connected: false,
              reconnecting: false,
              error: error instanceof Error ? error.message : 'Unknown error'
            });
          }
        });
    } else if (connection) {
      // If connection already exists, update state
      setConnectionState({
        connected: true,
        reconnecting: false,
        error: null
      });
    }

    return () => {
      mounted = false;
    };
  }, [config.url, config.token]);

  return {
    connectionState,
    updateConnectionConfig,
    hasCredentials: !!(config.url && config.token)
  };
}

// React hook for entities
export function useHAEntities() {
  const [entities, setEntities] = useState<HassEntities | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!connection) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = subscribeEntities(connection, (entities) => {
      setEntities(entities);
      setLoading(false);
    });

    // If we don't have a connection yet, subscribe when it's ready
    const handleConnectionReady = () => {
      if (connection) {
        const unsubscribe = subscribeEntities(connection, (entities) => {
          setEntities(entities);
          setLoading(false);
        });
        return unsubscribe;
      }
    };

    // If no connection exists yet, subscribe to be notified when it's ready
    if (!connection) {
      connectionSubscribers.add(handleConnectionReady);
    }

    return () => {
      unsubscribe();
      connectionSubscribers.delete(handleConnectionReady);
    };
  }, []);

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

  useEffect(() => {
    if (!connection) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = subscribeServices(connection, (services) => {
      setServices(services);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return { services, loading };
}

// React hook for Home Assistant config
export function useHAConfig() {
  const [config, setConfig] = useState<HassConfig & { areas?: Record<string, { name: string }> } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!connection) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = subscribeConfig(connection, (config) => {
      setConfig(config);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return { config, loading };
}

// React hook for Home Assistant areas
export function useHAAreas() {
  const [areas, setAreas] = useState<Record<string, { name: string; area_id: string; aliases?: string[] }> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!connection) {
      setLoading(true);
      return;
    }

    setLoading(true);

    // Fetch areas using the WebSocket API
    const fetchAreas = async () => {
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

    fetchAreas();

    // Subscribe to area registry updates if connection supports it
    let unsubscribe = () => {};
    
    try {
      const sub = connection.subscribeMessage(
        (message) => {
          // Re-fetch areas when area registry updates
          fetchAreas();
        },
        { type: 'subscribe_events', event_type: 'area_registry_updated' }
      );
      unsubscribe = sub;
    } catch (error) {
      console.warn('Failed to subscribe to area registry updates:', error);
    }

    // If we don't have a connection yet, subscribe when it's ready
    const handleConnectionReady = () => {
      if (connection) {
        fetchAreas();
      }
    };

    // If no connection exists yet, subscribe to be notified when it's ready
    if (!connection) {
      connectionSubscribers.add(handleConnectionReady);
    }

    return () => {
      unsubscribe();
      connectionSubscribers.delete(handleConnectionReady);
    };
  }, [connection]);

  return { areas, loading };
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
export async function getHAEntityPicture(entityId: string, cacheBuster?: string): Promise<string | null> {
  if (!connection) {
    throw new Error('Not connected to Home Assistant');
  }
  
  const [config] = useKV('ha-connection-config', {
    url: '',
    token: ''
  });
  
  if (!config.url || !config.token) {
    throw new Error('Home Assistant URL or token not configured');
  }
  
  // Build the camera proxy URL
  const baseUrl = config.url.endsWith('/') ? config.url.slice(0, -1) : config.url;
  let url = `${baseUrl}/api/camera_proxy/${entityId}`;
  
  // Add cache buster if provided
  if (cacheBuster) {
    url += `?${cacheBuster}`;
  }
  
  return url;
}