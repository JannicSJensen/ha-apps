import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface ComponentLifecycle {
  name: string;
  mountTime: number;
  unmountTime?: number;
  renderCount: number;
  memoryUsage?: number;
}

// Global tracking
const activeComponents = new Map<string, ComponentLifecycle>();
const componentHistory: ComponentLifecycle[] = [];
let memoryCheckInterval: NodeJS.Timeout | null = null;

/**
 * Memory leak detection hook
 */
export function useMemoryLeakDetector(componentName: string) {
  const componentId = useRef(`${componentName}-${Date.now()}-${Math.random()}`);
  const renderCountRef = useRef(0);

  // Track component lifecycle
  useEffect(() => {
    const id = componentId.current;
    const lifecycle: ComponentLifecycle = {
      name: componentName,
      mountTime: Date.now(),
      renderCount: 0
    };

    activeComponents.set(id, lifecycle);

    // Start memory monitoring if not already running
    if (!memoryCheckInterval && typeof window !== 'undefined' && 'performance' in window) {
      startMemoryMonitoring();
    }

    console.log(`🟢 Component mounted: ${componentName} (${id})`);

    return () => {
      const component = activeComponents.get(id);
      if (component) {
        component.unmountTime = Date.now();
        component.renderCount = renderCountRef.current;
        
        // Move to history
        componentHistory.push(component);
        activeComponents.delete(id);

        // Keep history manageable
        if (componentHistory.length > 1000) {
          componentHistory.splice(0, 500);
        }
      }

      console.log(`🔴 Component unmounted: ${componentName} (${id})`);

      // Stop monitoring if no active components
      if (activeComponents.size === 0 && memoryCheckInterval) {
        stopMemoryMonitoring();
      }
    };
  }, [componentName]);

  // Track renders
  useEffect(() => {
    const id = componentId.current;
    const component = activeComponents.get(id);
    if (component) {
      component.renderCount++;
      renderCountRef.current = component.renderCount;

      // Warn if too many renders
      if (component.renderCount > 100) {
        console.warn(`⚠️  Component ${componentName} has rendered ${component.renderCount} times`);
        
        if (component.renderCount % 50 === 0) {
          toast.warning(`${componentName} may have a memory leak (${component.renderCount} renders)`);
        }
      }
    }
  });

  return {
    componentId: componentId.current,
    renderCount: renderCountRef.current
  };
}

/**
 * Start memory monitoring
 */
function startMemoryMonitoring() {
  if (memoryCheckInterval) return;

  memoryCheckInterval = setInterval(() => {
    const memoryInfo = getMemoryInfo();
    
    if (memoryInfo && memoryInfo.used > memoryInfo.limit * 0.8) {
      console.warn('⚠️  High memory usage detected:', memoryInfo);
      
      const report = getMemoryLeakReport();
      if (report.suspiciousComponents.length > 0) {
        toast.warning(`Potential memory leak detected in ${report.suspiciousComponents.length} component(s)`);
      }
    }
  }, 10000); // Check every 10 seconds
}

/**
 * Stop memory monitoring
 */
export function stopMemoryMonitoring() {
  if (memoryCheckInterval) {
    clearInterval(memoryCheckInterval);
    memoryCheckInterval = null;
  }
}

/**
 * Get memory information
 */
function getMemoryInfo() {
  if (typeof window === 'undefined' || !('performance' in window)) {
    return null;
  }

  // @ts-ignore - performance.memory is not in TypeScript types but exists in Chrome
  const memory = (window.performance as any).memory;
  
  if (!memory) return null;

  return {
    used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
    total: Math.round(memory.totalJSHeapSize / 1024 / 1024),
    limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024)
  };
}

/**
 * Get memory leak report
 */
export function getMemoryLeakReport() {
  const now = Date.now();
  const suspiciousComponents: ComponentLifecycle[] = [];
  const longLivedComponents: ComponentLifecycle[] = [];

  // Check active components
  activeComponents.forEach(component => {
    const lifespan = now - component.mountTime;
    
    // Components that have been alive for more than 5 minutes
    if (lifespan > 5 * 60 * 1000) {
      longLivedComponents.push(component);
    }
    
    // Components with excessive renders
    if (component.renderCount > 50) {
      suspiciousComponents.push(component);
    }
  });

  // Check recent history for components that unmounted quickly but rendered a lot
  componentHistory.forEach(component => {
    if (component.unmountTime && component.renderCount > 30) {
      const lifespan = component.unmountTime - component.mountTime;
      // High render count in short time = suspicious
      if (lifespan < 60000 && component.renderCount / (lifespan / 1000) > 5) {
        suspiciousComponents.push(component);
      }
    }
  });

  return {
    activeComponentCount: activeComponents.size,
    totalHistoryCount: componentHistory.length,
    suspiciousComponents: suspiciousComponents.slice(0, 10), // Limit to 10
    longLivedComponents: longLivedComponents.slice(0, 10),
    memoryInfo: getMemoryInfo()
  };
}

/**
 * Clear memory tracking data
 */
export function clearMemoryTrackingData() {
  activeComponents.clear();
  componentHistory.length = 0;
  console.log('🧹 Memory tracking data cleared');
  toast.success('Memory tracking data cleared');
}

/**
 * Memory leak detector debug component
 */
export function MemoryLeakDebugger() {
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  const report = getMemoryLeakReport();
  const memoryInfo = getMemoryInfo();

  return (
    <div className="fixed top-4 right-4 bg-card p-4 rounded-lg shadow-lg border max-w-sm z-50">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold">Memory Monitor</h3>
        <button
          onClick={clearMemoryTrackingData}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Clear
        </button>
      </div>
      
      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span>Active Components:</span>
          <span className={report.activeComponentCount > 50 ? 'text-orange-500' : ''}>
            {report.activeComponentCount}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span>Suspicious:</span>
          <span className={report.suspiciousComponents.length > 0 ? 'text-red-500' : 'text-green-500'}>
            {report.suspiciousComponents.length}
          </span>
        </div>

        {memoryInfo && (
          <div className="flex justify-between">
            <span>Memory:</span>
            <span>{memoryInfo.used}MB / {memoryInfo.limit}MB</span>
          </div>
        )}

        {report.suspiciousComponents.length > 0 && (
          <div className="mt-2 pt-2 border-t">
            <p className="text-red-500 font-medium">Suspicious Components:</p>
            {report.suspiciousComponents.slice(0, 3).map((comp, i) => (
              <div key={i} className="text-xs">
                {comp.name}: {comp.renderCount} renders
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}