// JavaScript wrapper for home-assistant-js-websocket to avoid TypeScript import issues
import {
  callService,
  createConnection,
  createLongLivedTokenAuth,
  subscribeConfig,
  subscribeEntities,
  subscribeServices
} from 'home-assistant-js-websocket';

// Export all the functions we need
export {
  callService,
  createConnection,
  createLongLivedTokenAuth,
  subscribeConfig,
  subscribeEntities,
  subscribeServices
};