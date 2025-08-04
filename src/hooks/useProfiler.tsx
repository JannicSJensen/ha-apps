import React, { Profiler, ProfilerOnRenderCallback } from 'react';
import { toast } from 'sonner';

interface ProfilerData {
  id: string;
  phase: 'mount' | 'update';
  actualDuration: number;
  baseDuration: number;
  startTime: number;
  commitTime: number;
}

const SLOW_COMPONENT_THRESHOLD = 16; // 16ms (60fps)
const profilerData: ProfilerData[] = [];
let slowComponentWarnings = new Set<string>();

/**
 * Performance profiler callback that logs slow components
 */
const onRenderCallback: ProfilerOnRenderCallback = (
  id,
  phase,
  actualDuration,
  baseDuration,
  startTime,
  commitTime
) => {
  // Store profiler data
  const data: ProfilerData = {
    id,
    phase,
    actualDuration,
    baseDuration,
    startTime,
    commitTime
  };
  
  profilerData.push(data);
  
  // Keep only recent data (last 100 entries)
  if (profilerData.length > 100) {
    profilerData.shift();
  }

  // Check for slow components
  if (actualDuration > SLOW_COMPONENT_THRESHOLD) {
    const warningKey = `${id}-slow-${phase}`;
    
    if (!slowComponentWarnings.has(warningKey)) {
      slowComponentWarnings.add(warningKey);
      
      console.warn(`🐌 SLOW COMPONENT: ${id}`, {
        phase,
        actualDuration: `${actualDuration.toFixed(2)}ms`,
        baseDuration: `${baseDuration.toFixed(2)}ms`,
        threshold: `${SLOW_COMPONENT_THRESHOLD}ms`
      });

      toast.warning(`Slow Component: ${id}`, {
        description: `${phase} phase took ${actualDuration.toFixed(1)}ms (>${SLOW_COMPONENT_THRESHOLD}ms)`,
        duration: 5000
      });

      // Clear warning after 30 seconds to allow re-warnings
      setTimeout(() => {
        slowComponentWarnings.delete(warningKey);
      }, 30000);
    }
  }

  // Log all renders in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`⚡ ${id} ${phase}:`, {
      actualDuration: `${actualDuration.toFixed(2)}ms`,
      baseDuration: `${baseDuration.toFixed(2)}ms`
    });
  }
};

/**
 * Performance Profiler wrapper component
 */
interface PerformanceProfilerProps {
  id: string;
  children: React.ReactNode;
  enabled?: boolean;
}

export function PerformanceProfiler({ 
  id, 
  children, 
  enabled = process.env.NODE_ENV === 'development' 
}: PerformanceProfilerProps) {
  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <Profiler id={id} onRender={onRenderCallback}>
      {children}
    </Profiler>
  );
}

/**
 * Get profiler data for analysis
 */
export function getProfilerData(): ProfilerData[] {
  return [...profilerData];
}

/**
 * Clear profiler data
 */
export function clearProfilerData(): void {
  profilerData.length = 0;
  slowComponentWarnings.clear();
  console.log('🧹 Profiler data cleared');
}

/**
 * Get performance summary
 */
export function getPerformanceSummary() {
  if (profilerData.length === 0) {
    return {
      totalComponents: 0,
      averageRenderTime: 0,
      slowRenders: 0,
      mountVsUpdate: { mounts: 0, updates: 0 }
    };
  }

  const totalRenderTime = profilerData.reduce((sum, data) => sum + data.actualDuration, 0);
  const averageRenderTime = totalRenderTime / profilerData.length;
  const slowRenders = profilerData.filter(data => data.actualDuration > SLOW_COMPONENT_THRESHOLD).length;
  
  const mounts = profilerData.filter(data => data.phase === 'mount').length;
  const updates = profilerData.filter(data => data.phase === 'update').length;

  return {
    totalComponents: profilerData.length,
    averageRenderTime: Number(averageRenderTime.toFixed(2)),
    slowRenders,
    mountVsUpdate: { mounts, updates },
    slowRenderPercentage: Number(((slowRenders / profilerData.length) * 100).toFixed(1))
  };
}