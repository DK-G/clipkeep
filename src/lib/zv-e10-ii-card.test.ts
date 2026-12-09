import { describe, expect, it } from 'vitest';
import { assessCard, presets } from './zv-e10-ii-card';

describe('ZV-E10 II 60p recording', () => {
  it('compares 60 minutes at 200 Mbps with the two published capacities', () => {
    expect(assessCard(presets[0], false, 60, '64', 'U3')).toMatchObject({ required: 'U3', remaining: 35, candidate128: true });
    expect(assessCard(presets[0], false, 60, '128', 'U3')).toMatchObject({ remaining: 70, needsCard: false });
  });
  it('does not apply proxy-off recording times to proxy recording', () => {
    expect(assessCard(presets[0], true, 60, '128', 'U3')).toMatchObject({ required: 'V60', speedOK: false, remaining: undefined });
    expect(assessCard(presets[7], true, 60, '128', 'U3', 61)).toMatchObject({ required: 'U3', needsCard: false });
  });
  it('requires V90 for intra and rejects a 128 GB candidate when it would run short', () => {
    expect(assessCard(presets[9], false, 26, '128', 'V60')).toMatchObject({ required: 'V90', remaining: 25, candidate128: false, speedOK: false });
  });
  it('uses the camera reading even when zero; other capacities require a reading', () => {
    expect(assessCard(presets[0], false, 1, '128', 'U3', 0).needsCard).toBe(true);
    expect(assessCard(presets[0], false, 1, 'other', 'U3').remaining).toBeUndefined();
  });
  it('distinguishes an unread marking from a missing card', () => {
    expect(assessCard(presets[0], false, 70, '128', 'unknown')).toMatchObject({ knownSpeed: false, needsCard: false });
    expect(assessCard(presets[0], false, 70, 'none', 'unknown')).toMatchObject({ candidate128: true, remaining: undefined });
  });
});
