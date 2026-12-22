import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ColorName } from '@/theme';
import type { BayStatus, JobStage, Severity, Tone } from '@/types';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** How a state looks everywhere it appears. Always icon plus words, never colour alone. */
export interface StatusLook {
  label: string;
  color: ColorName;
  icon: IconName;
}

export const SEVERITY: Record<Severity, StatusLook> = {
  critical: { label: 'Critical', color: 'stop', icon: 'alert-octagon' },
  recommended: { label: 'Recommended', color: 'wait', icon: 'alert' },
  healthy: { label: 'Healthy', color: 'go', icon: 'check-circle' },
};

export const TONE: Record<Tone, { color: ColorName; icon: IconName }> = {
  info: { color: 'info', icon: 'information' },
  success: { color: 'go', icon: 'check-circle' },
  warning: { color: 'wait', icon: 'alert' },
  critical: { color: 'stop', icon: 'alert-octagon' },
};

export const BAY_STATUS: Record<BayStatus, StatusLook> = {
  occupied: { label: 'Working', color: 'info', icon: 'wrench' },
  awaiting: { label: 'Waiting for customer', color: 'wait', icon: 'account-clock' },
  qc: { label: 'Final check', color: 'check', icon: 'clipboard-check' },
  idle: { label: 'Free', color: 'faint', icon: 'circle-outline' },
};

export const STAGE_LABEL: Record<JobStage, string> = {
  checkin: 'Dropped off',
  diagnostics: 'Inspection',
  awaiting: 'Waiting for approval',
  in_progress: 'Repair',
  qc: 'Final check',
  ready: 'Ready for pickup',
  collected: 'Collected',
};
