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
          componentHistory.splice(0, 100);
        }

        console.log(`🔴 Component unmounted: ${componentName} (${id})`, {
          lifetime: component.unmountTime - component.mountTime + 'ms',
          renderCount: component.renderCount
        });
      }
    };
  }, [componentName]);

  // Track renders
  useEffect(() => {
    renderCountRef.current++;
    const component = activeComponents.get(componentId.current);
    if (component) {
      component.renderCount = renderCountRef.current;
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
  if (typeof window === 'undefined' || !('performance' in window)) {
    return;
  }

  memoryCheckInterval = setInterval(() => {
    checkMemoryUsage();
    checkForLeaks();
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
 * Check current memory usage
 */
function checkMemoryUsage() {
  if (typeof window === 'undefined' || !('performance' in window)) {
    return;
  }

  // @ts-ignore - memory API might not be available in all browsers
  const memory = (performance as any).memory;
  
  if (memory) {
    const memoryInfo = {
      used: Math.round(memory.usedJSHeapSize / 1048576), // MB
      total: Math.round(memory.totalJSHeapSize / 1048576), // MB
      limit: Math.round(memory.jsHeapSizeLimit / 1048576) // MB
    };

    // Warn if memory usage is high
    const usagePercentage = (memoryInfo.used / memoryInfo.limit) * 100;
    
    if (usagePercentage > 80) {
      console.warn('🔥 HIGH MEMORY USAGE:', memoryInfo);
      toast.warning('High memory usage detected', {
        description: `${memoryInfo.used}MB used (${usagePercentage.toFixed(1)}%)`,
        duration: 5000
      });
    }

    // Update active components with memory info
    activeComponents.forEach(component => {
      component.memoryUsage = memoryInfo.used;
    });

    if (process.env.NODE_ENV === 'development') {
      console.log('💾 Memory usage:', memoryInfo);
    }
  }
}

/**
 * Check for potential memory leaks
 */
function checkForLeaks() {
  const activeCount = activeComponents.size;
  const longLivedComponents: ComponentLifecycle[] = [];
  const now = Date.now();

  // Check for components that have been alive too long
  activeComponents.forEach(component => {
    const lifetime = now - component.mountTime;
    const lifetimeMinutes = lifetime / (1000 * 60);
    
    // Flag components alive for more than 30 minutes with high render count
    if (lifetimeMinutes > 30 && component.renderCount > 1000) {
      longLivedComponents.push(component);
    }
  });

  if (longLivedComponents.length > 0) {
    console.warn('⚠️ POTENTIAL MEMORY LEAKS detected:', longLivedComponents);
    toast.warning('Potential memory leaks detected', {
      description: `${longLivedComponents.length} long-lived components found`,
      duration: 10000
    });
  }

  // Warn if too many components are active
  if (activeCount > 100) {
    console.warn(`⚠️ HIGH COMPONENT COUNT: ${activeCount} active components`);
    toast.warning('High component count', {
      description: `${activeCount} components currently active`,
      duration: 5000
    });
  }

  if (process.env.NODE_ENV === 'development') {
    console.log(`📊 Active components: ${activeCount}`);
  }
}

/**
 * Get memory leak report
 */
export function getMemoryLeakReport() {
  const now = Date.now();
  const activeCount = activeComponents.size;
  const suspiciousComponents: ComponentLifecycle[] = [];

  activeComponents.forEach(component => {
    const lifetime = now - component.mountTime;
    const lifetimeMinutes = lifetime / (1000 * 60);
    
    // Consider suspicious if alive > 15 minutes with > 500 renders
    if (lifetimeMinutes > 15 && component.renderCount > 500) {
      suspiciousComponents.push(component);
    }
  });

  return {
    activeComponentCount: activeCount,
    suspiciousComponents,
    totalComponentHistory: componentHistory.length,
    memoryInfo: getMemoryInfo()
  };
}

/**
 * Get current memory information
 */
function getMemoryInfo() {
  if (typeof window === 'undefined' || !('performance' in window)) {
    return null;
  }

  // @ts-ignore
  const memory = (performance as any).memory;
  
  if (memory) {
    return {
      used: Math.round(memory.usedJSHeapSize / 1048576), // MB
      total: Math.round(memory.totalJSHeapSize / 1048576), // MB
      limit: Math.round(memory.jsHeapSizeLimit / 1048576) // MB
    };
  }
  
  return null;
}

/**
 * Clear all tracking data
 */
export function clearMemoryTrackingData() {
  activeComponents.clear();
  componentHistory.length = 0;
  console.log('🧹 Memory tracking data cleared');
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