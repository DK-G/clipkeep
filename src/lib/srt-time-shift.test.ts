import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { shiftSubtitles } = require('../../public/tools/srt-time-shift.js');

describe('the script delivered to the SRT tool', () => {
  it('carries across the hour, preserving the BOM, text and positioning suffix', () => {
    const source = '\uFEFF1\r\n00:59:59,900 --> 01:00:02,000 X1:10\r\n字幕の例\r\n二行目\r\n';
    const result = shiftSubtitles(source, 250);
    expect(result).toEqual({
      count: 1,
      removed: 0,
      text: '\uFEFF1\n01:00:00,150 --> 01:00:02,250 X1:10\n字幕の例\n二行目\n',
    });
  });

  it('drops cues ending at zero and clamps the first visible cue to zero', () => {
    const source = '1\n00:00:00,100 --> 00:00:01,000\n早い字幕\n\n2\n00:00:00,900 --> 00:00:03,000\n次の字幕';
    expect(shiftSubtitles(source, -1000)).toEqual({
      count: 1,
      removed: 1,
      text: '1\n00:00:00,000 --> 00:00:02,000\n次の字幕\n',
    });
    expect(shiftSubtitles(source, -3000)).toEqual({ count: 0, removed: 2, text: '' });
  });

  it('rejects invalid timestamps and reversed cue ranges', () => {
    expect(() => shiftSubtitles('1\n00:00:60,000 --> 00:01:10,000\n字幕', 0)).toThrow('1番目');
    expect(() => shiftSubtitles('1\n00:00:05,000 --> 00:00:03,000\n字幕', 0)).toThrow('1番目');
  });
});
