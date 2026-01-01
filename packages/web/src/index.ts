// Main plugin export
export { SacredTimePlugin, initSacredTime } from './plugin';
export * from './types';
export * from './utils/formatting';
export * from './utils/location';

// React component (if React is available)
export { SacredTimeWidget } from './react/SacredTimeWidget';
export type { SacredTimeWidgetProps } from './react/SacredTimeWidget';

