export { useDragAndDrop } from './useDragAndDrop';
export type { DragState, DragHandlers, UseDragAndDropOptions } from './useDragAndDrop';

// Performance monitoring hooks
export { 
  usePerformanceMonitor, 
  withPerformanceMonitor, 
  PerformanceDebugger 
} from './usePerformanceMonitor';

export { 
  PerformanceProfiler, 
  getProfilerData, 
  clearProfilerData, 
  getPerformanceSummary 
} from './useProfiler';

export { 
  useMemoryLeakDetector, 
  stopMemoryMonitoring, 
  getMemoryLeakReport, 
  clearMemoryTrackingData, 
  MemoryLeakDebugger 
} from './useMemoryLeakDetector';

// Safe hooks to prevent infinite loops
export {
  useSafeEffect,
  useSafeState,
  useSafeCallback,
  getEffectTrackingReport,
  clearEffectTrackingData,
  useStaleClosureDetector
} from './useSafeHooks';

// Render loop prevention
export {
  RenderLoopPreventor,
  withRenderLoopPrevention,
  getRenderTrackingReport,
  clearRenderTrackingData,
  unblockComponent,
  useRenderFrequencyTracker
} from './useRenderLoopPrevention';