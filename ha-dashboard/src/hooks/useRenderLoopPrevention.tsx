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

  const now = Date.now();
  
  // Check if component is currently blocked
  if (tracker.blocked) {
    const blockDuration = now - tracker.lastBlockTime;
    const BLOCK_DURATION = 10000; // 10 seconds
    
    if (blockDuration < BLOCK_DURATION) {
      if (FallbackComponent && error) {
        const reset = () => {
          tracker!.blocked = false;
          tracker!.count = 0;
          tracker!.timestamps = [];
          setIsBlocked(false);
          setError(null);
        };
        return <FallbackComponent error={error} reset={reset} />;
      }
      
      return (
        <div className="p-4 text-center bg-destructive/10 border border-destructive/20 rounded-lg">
          <h3 className="font-semibold text-destructive mb-2">Render Loop Detected</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Component "{componentName}" was blocked due to excessive re-rendering.
          </p>
          <button
            onClick={() => {
              tracker!.blocked = false;
              tracker!.count = 0;
              tracker!.timestamps = [];
              setIsBlocked(false);
              setError(null);
            }}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90"
          >
            Retry Component
          </button>
        </div>
      );
    } else {
      // Auto-unblock after duration
      tracker.blocked = false;
      tracker.count = 0;
      tracker.timestamps = [];
      setIsBlocked(false);
      setError(null);
    }
  }

  // Update render count and timestamps
  tracker.count++;
  tracker.timestamps.push(now);
  
  // Remove old timestamps outside the time window
  tracker.timestamps = tracker.timestamps.filter(
    timestamp => now - timestamp <= timeWindow
  );

  // Check for render loop
  const recentRenders = tracker.timestamps.length;
  
  if (recentRenders > maxRenders) {
    console.error(`🚨 RENDER LOOP DETECTED: ${componentName}`, {
      renderCount: recentRenders,
      timeWindow: `${timeWindow}ms`,
      componentName
    });

    const loopError = new Error(
      `Render loop detected in ${componentName}: ${recentRenders} renders in ${timeWindow}ms`
    );

    // Block the component
    tracker.blocked = true;
    tracker.lastBlockTime = now;
    setError(loopError);
    setIsBlocked(true);

    // Notify callback
    onLoopDetected?.(componentName, recentRenders);

    // Show toast notification
    toast.error(`Render Loop Blocked: ${componentName}`, {
      description: `Component blocked after ${recentRenders} renders. Check for infinite loops.`,
      duration: 10000
    });

    return null; // Block rendering temporarily
  }

  // Log warnings at thresholds
  if (recentRenders === Math.floor(maxRenders * 0.7)) {
    console.warn(`⚠️ High render frequency: ${componentName} (${recentRenders}/${maxRenders})`);
  }

  return <>{children}</>;
}

/**
 * Higher-order component version of render loop prevention
 */
export function withRenderLoopPrevention<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName?: string,
  config?: {
    maxRenders?: number;
    timeWindow?: number;
    onLoopDetected?: (componentName: string, renderCount: number) => void;
  }
) {
  const name = componentName || WrappedComponent.displayName || WrappedComponent.name || 'UnknownComponent';
  
  const ProtectedComponent = (props: P) => (
    <RenderLoopPreventor
      componentName={name}
      maxRenders={config?.maxRenders}
      timeWindow={config?.timeWindow}
      onLoopDetected={config?.onLoopDetected}
    >
      <WrappedComponent {...props} />
    </RenderLoopPreventor>
  );

  ProtectedComponent.displayName = `withRenderLoopPrevention(${name})`;
  
  return ProtectedComponent;
}

/**
 * Hook to track render frequency for a component
 */
export function useRenderFrequencyTracker(
  componentName: string,
  options: {
    maxRenders?: number;
    timeWindow?: number;
    onWarning?: (count: number) => void;
  } = {}
) {
  const { maxRenders = 30, timeWindow = 5000, onWarning } = options;
  const renderCountRef = useRef(0);
  const timestampsRef = useRef<number[]>([]);

  // Track this render
  renderCountRef.current++;
  const now = Date.now();
  timestampsRef.current.push(now);

  // Clean old timestamps
  timestampsRef.current = timestampsRef.current.filter(
    timestamp => now - timestamp <= timeWindow
  );

  const recentRenders = timestampsRef.current.length;

  // Warn at 80% threshold
  if (recentRenders >= maxRenders * 0.8 && onWarning) {
    onWarning(recentRenders);
  }

  useEffect(() => {
    if (recentRenders > maxRenders) {
      console.warn(`🔶 High render frequency: ${componentName} - ${recentRenders} renders in ${timeWindow}ms`);
    }
  }, [componentName, recentRenders, maxRenders, timeWindow]);

  return {
    renderCount: renderCountRef.current,
    recentRenders,
    isHighFrequency: recentRenders > maxRenders * 0.7
  };
}

/**
 * Get render tracking report for debugging
 */
export function getRenderTrackingReport() {
  const report = Array.from(renderTrackers.entries()).map(([name, tracker]) => ({
    componentName: name,
    totalRenders: tracker.count,
    recentRenders: tracker.timestamps.length,
    isBlocked: tracker.blocked,
    lastBlockTime: tracker.lastBlockTime
  }));

  return {
    components: report,
    totalComponents: report.length,
    blockedComponents: report.filter(c => c.isBlocked).length,
    highActivityComponents: report.filter(c => c.recentRenders > 20).length
  };
}

/**
 * Clear render tracking data
 */
export function clearRenderTrackingData() {
  renderTrackers.clear();
  console.log('🧹 Render tracking data cleared');
}

/**
 * Manually unblock a component
 */
export function unblockComponent(componentName: string) {
  const tracker = renderTrackers.get(componentName);
  if (tracker) {
    tracker.blocked = false;
    tracker.count = 0;
    tracker.timestamps = [];
    console.log(`✅ Component unblocked: ${componentName}`);
    return true;
  }
  return false;
}