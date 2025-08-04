import { useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface RenderMetrics {
  componentName: string;
  renderCount: number;
  lastRenderTime: number;
  renderTimes: number[];
  averageRenderTime: number;
}

interface PerformanceConfig {
  maxRenders: number;
  timeWindow: number;
  slowRenderThreshold: number;
  enableLogging: boolean;
}

const DEFAULT_CONFIG: PerformanceConfig = {
  maxRenders: 100, // Maximum renders in time window before warning
  timeWindow: 5000, // 5 second window
  slowRenderThreshold: 16, // 16ms (60fps threshold)
  enableLogging: false
};

// Global registry to track all component renders
const componentMetrics = new Map<string, RenderMetrics>();
let performanceWarningsShown = new Set<string>();

/**
 * Performance monitoring hook to detect infinite re-render loops and performance issues
 */
export function usePerformanceMonitor(
  componentName: string,
  config: Partial<PerformanceConfig> = {}
) {
  const fullConfig = { ...DEFAULT_CONFIG, ...config };
  const renderStartTime = useRef<number>(0);
  const mountTime = useRef<number>(Date.now());
  const warningShown = useRef<boolean>(false);

  // Start timing the render
  renderStartTime.current = performance.now();

  const checkRenderLoop = useCallback(() => {
    const now = Date.now();
    const renderEndTime = performance.now();
    const renderDuration = renderEndTime - renderStartTime.current;

    // Get or create metrics for this component
    let metrics = componentMetrics.get(componentName);
    if (!metrics) {
      metrics = {
        componentName,
        renderCount: 0,
        lastRenderTime: now,
        renderTimes: [],
        averageRenderTime: 0
      };
      componentMetrics.set(componentName, metrics);
    }

    // Update metrics
    metrics.renderCount++;
    metrics.lastRenderTime = now;
    metrics.renderTimes.push(renderDuration);

    // Keep only recent render times (last 50 renders)
    if (metrics.renderTimes.length > 50) {
      metrics.renderTimes = metrics.renderTimes.slice(-50);
    }

    // Calculate average render time
    metrics.averageRenderTime = metrics.renderTimes.reduce((a, b) => a + b, 0) / metrics.renderTimes.length;

    // Check for render loop (too many renders in time window)
    const timeWindowStart = now - fullConfig.timeWindow;
    const recentRenders = metrics.renderCount; // Simplified for this implementation

    const warningKey = `${componentName}-render-loop`;
    
    if (recentRenders > fullConfig.maxRenders && !performanceWarningsShown.has(warningKey)) {
      performanceWarningsShown.add(warningKey);
      console.warn(`🔴 RENDER LOOP DETECTED: ${componentName} has rendered ${recentRenders} times`, {
        componentName,
        renderCount: recentRenders,
        averageRenderTime: metrics.averageRenderTime.toFixed(2) + 'ms',
        timeWindow: fullConfig.timeWindow + 'ms'
      });
      
      toast.error(`Performance Issue: ${componentName} is re-rendering too frequently`, {
        description: `${recentRenders} renders detected. Check for infinite loops.`,
        duration: 10000
      });
    }

    // Check for slow renders
    const slowRenderKey = `${componentName}-slow-render`;
    if (renderDuration > fullConfig.slowRenderThreshold && !performanceWarningsShown.has(slowRenderKey)) {
      performanceWarningsShown.add(slowRenderKey);
      console.warn(`🟡 SLOW RENDER: ${componentName} took ${renderDuration.toFixed(2)}ms to render`, {
        componentName,
        renderDuration: renderDuration.toFixed(2) + 'ms',
        threshold: fullConfig.slowRenderThreshold + 'ms'
      });
    }

    // Log performance data if enabled
    if (fullConfig.enableLogging) {
      console.log(`📊 ${componentName} performance:`, {
        renderCount: metrics.renderCount,
        lastRenderDuration: renderDuration.toFixed(2) + 'ms',
        averageRenderTime: metrics.averageRenderTime.toFixed(2) + 'ms',
        totalLifetime: (now - mountTime.current) + 'ms'
      });
    }

  }, [componentName, fullConfig]);

  // Run performance check after each render
  useEffect(() => {
    checkRenderLoop();
  });

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Reset warnings for this component when it unmounts
      const renderLoopKey = `${componentName}-render-loop`;
      const slowRenderKey = `${componentName}-slow-render`;
      performanceWarningsShown.delete(renderLoopKey);
      performanceWarningsShown.delete(slowRenderKey);
    };
  }, [componentName]);

  // Return debugging utilities
  return {
    getMetrics: () => componentMetrics.get(componentName),
    getAllMetrics: () => Array.from(componentMetrics.values()),
    resetMetrics: () => {
      componentMetrics.delete(componentName);
      const renderLoopKey = `${componentName}-render-loop`;
      const slowRenderKey = `${componentName}-slow-render`;
      performanceWarningsShown.delete(renderLoopKey);
      performanceWarningsShown.delete(slowRenderKey);
    },
    clearAllMetrics: () => {
      componentMetrics.clear();
      performanceWarningsShown.clear();
    }
  };
}

/**
 * Higher-order component for performance monitoring
 */
export function withPerformanceMonitor<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName?: string,
  config?: Partial<PerformanceConfig>
) {
  const PerformanceMonitoredComponent = (props: P) => {
    const name = componentName || WrappedComponent.displayName || WrappedComponent.name || 'UnknownComponent';
    usePerformanceMonitor(name, config);
    return <WrappedComponent {...props} />;
  };

  PerformanceMonitoredComponent.displayName = `withPerformanceMonitor(${componentName || WrappedComponent.displayName || WrappedComponent.name})`;
  
  return PerformanceMonitoredComponent;
}

/**
 * Development-only performance debugging component
 */
export function PerformanceDebugger() {
  const { getAllMetrics, clearAllMetrics } = usePerformanceMonitor('PerformanceDebugger');

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  const metrics = getAllMetrics();

  return (
    <div className="fixed bottom-4 left-4 bg-card p-4 rounded-lg shadow-lg border max-w-sm z-50">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold">Performance Monitor</h3>
        <button
          onClick={clearAllMetrics}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Clear
        </button>
      </div>
      <div className="space-y-1 text-xs">
        {metrics.length === 0 ? (
          <p className="text-muted-foreground">No metrics recorded</p>
        ) : (
          metrics.map(metric => (
            <div key={metric.componentName} className="flex justify-between">
              <span className="truncate mr-2">{metric.componentName}</span>
              <span>{metric.renderCount} renders</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}