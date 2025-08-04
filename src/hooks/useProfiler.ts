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
      
      console.warn(`🐌 SLOW COMPONENT: ${id} (${phase})`, {
        actualDuration: `${actualDuration.toFixed(2)}ms`,
        baseDuration: `${baseDuration.toFixed(2)}ms`,
        phase,
        threshold: `${SLOW_COMPONENT_THRESHOLD}ms`
      });

      // Show toast for very slow components (> 50ms)
      if (actualDuration > 50) {
        toast.warning(`Slow component detected: ${id}`, {
          description: `${phase} took ${actualDuration.toFixed(2)}ms`,
          duration: 5000
        });
      }
      
      // Clear warning after some time to avoid spam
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
}

/**
 * Get performance summary
 */
export function getPerformanceSummary() {
  if (profilerData.length === 0) {
    return { totalComponents: 0, slowComponents: [], averageDuration: 0 };
  }

  const componentStats = new Map<string, { 
    count: number; 
    totalDuration: number; 
    maxDuration: number; 
    phases: { mount: number; update: number } 
  }>();

  profilerData.forEach(data => {
    const existing = componentStats.get(data.id) || { 
      count: 0, 
      totalDuration: 0, 
      maxDuration: 0,
      phases: { mount: 0, update: 0 }
    };
    
    existing.count++;
    existing.totalDuration += data.actualDuration;
    existing.maxDuration = Math.max(existing.maxDuration, data.actualDuration);
    existing.phases[data.phase]++;
    
    componentStats.set(data.id, existing);
  });

  const slowComponents = Array.from(componentStats.entries())
    .map(([id, stats]) => ({
      id,
      averageDuration: stats.totalDuration / stats.count,
      maxDuration: stats.maxDuration,
      renderCount: stats.count,
      mountCount: stats.phases.mount,
      updateCount: stats.phases.update
    }))
    .filter(comp => comp.averageDuration > SLOW_COMPONENT_THRESHOLD)
    .sort((a, b) => b.averageDuration - a.averageDuration);

  const totalDuration = profilerData.reduce((sum, data) => sum + data.actualDuration, 0);
  const averageDuration = totalDuration / profilerData.length;

  return {
    totalComponents: componentStats.size,
    slowComponents,
    averageDuration,
    totalRenders: profilerData.length
  };
}