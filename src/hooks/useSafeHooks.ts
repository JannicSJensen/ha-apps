import React, { useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';

interface EffectTracker {
  componentName: string;
  effectId: string;
  executionCount: number;
  lastExecution: number;
  dependencies: any[];
}

// Global tracking for effects
const effectTrackers = new Map<string, EffectTracker>();
const effectWarnings = new Set<string>();

/**
 * Safe useEffect hook that detects infinite loops
 */
export function useSafeEffect(
  effect: () => void | (() => void),
  deps: React.DependencyList | undefined,
  componentName: string,
  effectName: string = 'anonymous',
  options: {
    maxExecutions?: number;
    timeWindow?: number;
    warnThreshold?: number;
  } = {}
) {
  const {
    maxExecutions = 100,
    timeWindow = 5000, // 5 seconds
    warnThreshold = 10
  } = options;

  const trackerId = `${componentName}-${effectName}`;
  const lastDeps = useRef<any[]>();
  const executionCount = useRef(0);

  // Check for dependency changes
  const depsChanged = !deps || !lastDeps.current || 
    deps.length !== lastDeps.current.length ||
    deps.some((dep, i) => !Object.is(dep, lastDeps.current![i]));

  useEffect(() => {
    const now = Date.now();
    
    // Update tracker
    let tracker = effectTrackers.get(trackerId);
    if (!tracker) {
      tracker = {
        componentName,
        effectId: effectName,
        executionCount: 0,
        lastExecution: now,
        dependencies: deps ? [...deps] : []
      };
      effectTrackers.set(trackerId, tracker);
    }

    tracker.executionCount++;
    tracker.lastExecution = now;
    tracker.dependencies = deps ? [...deps] : [];

    // Check for rapid executions
    const recentExecutions = tracker.executionCount;
    
    // Warn if too many executions
    const warningKey = `${trackerId}-excessive`;
    if (recentExecutions > warnThreshold && !effectWarnings.has(warningKey)) {
      effectWarnings.add(warningKey);
      console.warn(`⚠️ EFFECT EXECUTING FREQUENTLY: ${componentName}.${effectName}`, {
        executions: recentExecutions,
        dependencies: tracker.dependencies
      });
    }

    // Error if maximum executions exceeded
    const errorKey = `${trackerId}-loop`;
    if (recentExecutions > maxExecutions && !effectWarnings.has(errorKey)) {
      effectWarnings.add(errorKey);
      console.error(`🔴 INFINITE EFFECT LOOP DETECTED: ${componentName}.${effectName}`, {
        executions: recentExecutions,
        dependencies: tracker.dependencies
      });
      
      toast.error(`Infinite loop detected in ${componentName}`, {
        description: `Effect "${effectName}" executed ${recentExecutions} times`,
        duration: 10000
      });
      
      // Don't execute the effect to prevent further loops
      return;
    }

    // Execute the effect
    return effect();
    
  }, deps);

  // Cleanup warnings on unmount
  useEffect(() => {
    return () => {
      effectWarnings.delete(`${trackerId}-excessive`);
      effectWarnings.delete(`${trackerId}-loop`);
    };
  }, [trackerId]);

  lastDeps.current = deps ? [...deps] : [];
}

/**
 * Safe useState that detects rapid state changes
 */
export function useSafeState<T>(
  initialValue: T | (() => T),
  componentName: string,
  stateName: string = 'state',
  options: {
    maxChanges?: number;
    timeWindow?: number;
  } = {}
) {
  const {
    maxChanges = 50,
    timeWindow = 1000 // 1 second
  } = options;

  const [state, setState] = React.useState(initialValue);
  const changeCount = useRef(0);
  const lastChangeTime = useRef(Date.now());
  const changeHistory = useRef<number[]>([]);

  const safeSetter = useCallback((newValue: T | ((prev: T) => T)) => {
    const now = Date.now();
    
    // Add to change history
    changeHistory.current.push(now);
    
    // Keep only recent changes
    const cutoffTime = now - timeWindow;
    changeHistory.current = changeHistory.current.filter(time => time > cutoffTime);
    
    // Check for rapid changes
    if (changeHistory.current.length > maxChanges) {
      const warningKey = `${componentName}-${stateName}-rapid-changes`;
      if (!effectWarnings.has(warningKey)) {
        effectWarnings.add(warningKey);
        console.warn(`⚠️ RAPID STATE CHANGES: ${componentName}.${stateName}`, {
          changesInWindow: changeHistory.current.length,
          timeWindow: timeWindow + 'ms'
        });
        
        toast.warning(`Rapid state changes in ${componentName}`, {
          description: `"${stateName}" changed ${changeHistory.current.length} times in ${timeWindow}ms`,
          duration: 5000
        });
        
        // Clear warning after some time
        setTimeout(() => {
          effectWarnings.delete(warningKey);
        }, 30000);
      }
    }
    
    setState(newValue);
  }, [componentName, stateName, maxChanges, timeWindow]);

  return [state, safeSetter] as const;
}

/**
 * Safe useCallback that detects recreation loops
 */
export function useSafeCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: React.DependencyList,
  componentName: string,
  callbackName: string = 'callback'
): T {
  const recreationCount = useRef(0);
  const lastDeps = useRef<any[]>();
  
  // Check if dependencies actually changed
  const depsChanged = !lastDeps.current || 
    deps.length !== lastDeps.current.length ||
    deps.some((dep, i) => !Object.is(dep, lastDeps.current![i]));

  if (depsChanged) {
    recreationCount.current++;
    
    // Warn about frequent recreations
    if (recreationCount.current > 20) {
      const warningKey = `${componentName}-${callbackName}-recreation`;
      if (!effectWarnings.has(warningKey)) {
        effectWarnings.add(warningKey);
        console.warn(`⚠️ CALLBACK RECREATING FREQUENTLY: ${componentName}.${callbackName}`, {
          recreations: recreationCount.current,
          dependencies: deps
        });
        
        setTimeout(() => {
          effectWarnings.delete(warningKey);
        }, 30000);
      }
    }
    
    lastDeps.current = [...deps];
  }

  return useCallback(callback, deps);
}

/**
 * Get effect tracking report
 */
export function getEffectTrackingReport() {
  const trackers = Array.from(effectTrackers.values());
  
  const frequentEffects = trackers
    .filter(tracker => tracker.executionCount > 10)
    .sort((a, b) => b.executionCount - a.executionCount);
    
  return {
    totalEffects: trackers.length,
    frequentEffects,
    totalExecutions: trackers.reduce((sum, tracker) => sum + tracker.executionCount, 0)
  };
}

/**
 * Clear effect tracking data
 */
export function clearEffectTrackingData() {
  effectTrackers.clear();
  effectWarnings.clear();
}

/**
 * Hook to detect stale closures
 */
export function useStaleClosureDetector<T>(
  value: T,
  componentName: string,
  valueName: string = 'value'
) {
  const previousValue = useRef<T>(value);
  const staleReferences = useRef(0);

  useEffect(() => {
    if (!Object.is(previousValue.current, value)) {
      previousValue.current = value;
      staleReferences.current = 0;
    } else {
      staleReferences.current++;
      
      // Warn about potential stale closures
      if (staleReferences.current > 5) {
        console.warn(`⚠️ POTENTIAL STALE CLOSURE: ${componentName}.${valueName}`, {
          value,
          staleReferences: staleReferences.current
        });
      }
    }
  });

  return value;
}