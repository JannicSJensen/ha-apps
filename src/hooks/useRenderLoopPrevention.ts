import React, { useRef, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface RenderLoopPreventorProps {
  children: React.ReactNode;
  componentName: string;
  maxRenders?: number;
  timeWindow?: number;
  onLoopDetected?: (componentName: string, renderCount: number) => void;
  fallbackComponent?: React.ComponentType<{ error: Error; reset: () => void }>;
}

interface RenderTracker {
  count: number;
  timestamps: number[];
  blocked: boolean;
  lastBlockTime: number;
}

// Global render tracking
const renderTrackers = new Map<string, RenderTracker>();

/**
 * Render Loop Prevention Component
 * Wraps components to detect and prevent infinite render loops
 */
export function RenderLoopPreventor({
  children,
  componentName,
  maxRenders = 50,
  timeWindow = 3000, // 3 seconds
  onLoopDetected,
  fallbackComponent: FallbackComponent
}: RenderLoopPreventorProps) {
  const [isBlocked, setIsBlocked] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  const renderStart = performance.now();
  
  // Get or create tracker
  let tracker = renderTrackers.get(componentName);
  if (!tracker) {
    tracker = {
      count: 0,
      timestamps: [],
      blocked: false,
      lastBlockTime: 0
    };
    renderTrackers.set(componentName, tracker);
  }
  
  // Update render tracking
  tracker.count++;
  tracker.timestamps.push(renderStart);
  
  // Keep only recent timestamps
  const cutoffTime = renderStart - timeWindow;
  tracker.timestamps = tracker.timestamps.filter(time => time > cutoffTime);
  
  // Check for render loop
  if (tracker.timestamps.length > maxRenders && !tracker.blocked) {
    tracker.blocked = true;
    tracker.lastBlockTime = renderStart;
    
    const loopError = new Error(`Render loop detected in ${componentName}: ${tracker.timestamps.length} renders in ${timeWindow}ms`);
    
    console.error('🔴 RENDER LOOP BLOCKED:', {
      componentName,
      renderCount: tracker.timestamps.length,
      timeWindow: timeWindow + 'ms'
    });
    
    toast.error(`Render loop blocked: ${componentName}`, {
      description: `${tracker.timestamps.length} renders in ${timeWindow}ms`,
      duration: 10000
    });
    
    if (onLoopDetected) {
      onLoopDetected(componentName, tracker.timestamps.length);
    }
    
    setIsBlocked(true);
    setError(loopError);
  }
  
  // Auto-unblock after some time if component has stabilized
  useEffect(() => {
    if (tracker?.blocked && renderStart - tracker.lastBlockTime > 10000) { // 10 seconds
      tracker.blocked = false;
      tracker.timestamps = [];
      tracker.count = 0;
      setIsBlocked(false);
      setError(null);
      console.log(`✅ Render loop block lifted: ${componentName}`);
    }
  });
  
  const reset = () => {
    if (tracker) {
      tracker.blocked = false;
      tracker.timestamps = [];
      tracker.count = 0;
    }
    setIsBlocked(false);
    setError(null);
  };
  
  // Show fallback if blocked
  if (isBlocked && error) {
    if (FallbackComponent) {
      return <FallbackComponent error={error} reset={reset} />;
    }
    
    return (
      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 m-4">
        <h3 className="text-destructive font-semibold mb-2">
          Render Loop Detected
        </h3>
        <p className="text-sm text-muted-foreground mb-3">
          Component "{componentName}" was rendering too frequently and has been temporarily blocked.
        </p>
        <button
          onClick={reset}
          className="bg-primary text-primary-foreground px-3 py-1 rounded text-sm hover:bg-primary/90"
        >
          Reset Component
        </button>
      </div>
    );
  }
  
  return <>{children}</>;
}

/**
 * Higher-order component to wrap components with render loop prevention
 */
export function withRenderLoopPrevention<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName?: string,
  options?: {
    maxRenders?: number;
    timeWindow?: number;
    onLoopDetected?: (componentName: string, renderCount: number) => void;
  }
) {
  const name = componentName || WrappedComponent.displayName || WrappedComponent.name || 'UnknownComponent';
  
  const RenderLoopProtectedComponent = (props: P) => {
    return (
      <RenderLoopPreventor 
        componentName={name}
        maxRenders={options?.maxRenders}
        timeWindow={options?.timeWindow}
        onLoopDetected={options?.onLoopDetected}
      >
        <WrappedComponent {...props} />
      </RenderLoopPreventor>
    );
  };
  
  RenderLoopProtectedComponent.displayName = `withRenderLoopPrevention(${name})`;
  
  return RenderLoopProtectedComponent;
}

/**
 * Get render tracking report
 */
export function getRenderTrackingReport() {
  const trackers = Array.from(renderTrackers.entries()).map(([name, tracker]) => ({
    componentName: name,
    totalRenders: tracker.count,
    recentRenders: tracker.timestamps.length,
    isBlocked: tracker.blocked,
    lastBlockTime: tracker.lastBlockTime
  }));
  
  return {
    trackedComponents: trackers.length,
    blockedComponents: trackers.filter(t => t.isBlocked).length,
    highRenderComponents: trackers.filter(t => t.recentRenders > 10),
    totalRenders: trackers.reduce((sum, t) => sum + t.totalRenders, 0)
  };
}

/**
 * Clear render tracking data
 */
export function clearRenderTrackingData() {
  renderTrackers.clear();
}

/**
 * Manually unblock a component
 */
export function unblockComponent(componentName: string) {
  const tracker = renderTrackers.get(componentName);
  if (tracker) {
    tracker.blocked = false;
    tracker.timestamps = [];
    tracker.count = 0;
    console.log(`✅ Manually unblocked: ${componentName}`);
  }
}

/**
 * Hook to track render frequency for a component
 */
export function useRenderFrequencyTracker(componentName: string) {
  const renderCount = useRef(0);
  const renderTimes = useRef<number[]>([]);
  
  renderCount.current++;
  renderTimes.current.push(performance.now());
  
  // Keep last 100 renders
  if (renderTimes.current.length > 100) {
    renderTimes.current = renderTimes.current.slice(-100);
  }
  
  useEffect(() => {
    // Log render frequency in development
    if (process.env.NODE_ENV === 'development' && renderCount.current % 10 === 0) {
      const recentRenders = renderTimes.current.slice(-10);
      const timeSpan = recentRenders[recentRenders.length - 1] - recentRenders[0];
      const frequency = recentRenders.length / (timeSpan / 1000); // renders per second
      
      console.log(`📊 ${componentName} render frequency:`, {
        totalRenders: renderCount.current,
        recentFrequency: frequency.toFixed(2) + ' renders/sec'
      });
    }
  });
  
  return {
    renderCount: renderCount.current,
    getFrequency: () => {
      if (renderTimes.current.length < 2) return 0;
      const timeSpan = renderTimes.current[renderTimes.current.length - 1] - renderTimes.current[0];
      return renderTimes.current.length / (timeSpan / 1000);
    }
  };
}