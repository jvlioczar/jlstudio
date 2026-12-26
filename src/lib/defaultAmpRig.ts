import type { AmpRigSettings } from '../types/studio';

export const DEFAULT_AMP_RIG: AmpRigSettings = {
  ampModel: 'british-classic',
  pickup: 'humbucker',
  cab: '4x12-closed',
  gain: 52,
  drivePedal: false,
  driveAmount: 28,
  bass: 52,
  mid: 62,
  treble: 56,
  presence: 48,
  chorusOn: false,
  chorusMix: 20,
  delayOn: true,
  delayTimeMs: 320,
  delayFeedback: 22,
  delayMix: 14,
  reverbMix: 22,
  masterVolume: 92,
};
