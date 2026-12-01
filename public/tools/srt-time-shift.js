const timecode = '(\\d{2,}):([0-5]\\d):([0-5]\\d),(\\d{3})';
const timingLine = new RegExp(`^${timecode}[ \\t]+-->[ \\t]+${timecode}([ \\t].*)?$`);

function toMilliseconds(hours, minutes, seconds, milliseconds) {
  return Number(hours) * 3600000 + Number(minutes) * 60000 + Number(seconds) * 1000 + Number(milliseconds);
}

function formatTime(milliseconds) {
  const parts = [
    Math.floor(milliseconds / 3600000),
    Math.floor(milliseconds / 60000) % 60,
    Math.floor(milliseconds / 1000) % 60,
  ];
  return parts.map((value) => String(value).padStart(2, '0')).join(':')
    + ',' + String(milliseconds % 1000).padStart(3, '0');
}

function shiftSubtitles(text, offsetMs) {
  const hasBom = text.startsWith('\uFEFF');
  const blocks = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/^(?:[ \t]*\n)+|(?:\n[ \t]*)+$/g, '')
    .split(/\n(?:[ \t]*\n)+/);
  const output = [];
  let removed = 0;

  for (const [index, block] of blocks.entries()) {
    const [cueNumber, timing, ...lines] = block.split('\n');
    const match = timing?.match(timingLine);
    if (!/^\d+$/.test(cueNumber.trim()) || !match || lines.length === 0) {
      throw new Error(`${index + 1}番目の字幕を読み取れません。連番、タイムコード、字幕本文を確認してください。`);
    }

    const start = toMilliseconds(...match.slice(1, 5));
    const end = toMilliseconds(...match.slice(5, 9));
    const shiftedStart = start + offsetMs;
    const shiftedEnd = end + offsetMs;
    if (!Number.isSafeInteger(end) || end <= start || !Number.isSafeInteger(shiftedStart) || !Number.isSafeInteger(shiftedEnd)) {
      throw new Error(`${index + 1}番目の字幕の時間を確認してください。`);
    }
    if (shiftedEnd <= 0) {
      removed += 1;
      continue;
    }
    output.push([
      output.length + 1,
      `${formatTime(Math.max(0, shiftedStart))} --> ${formatTime(shiftedEnd)}${match[9] ?? ''}`,
      ...lines,
    ].join('\n'));
  }

  return {
    count: output.length,
    removed,
    text: output.length ? (hasBom ? '\uFEFF' : '') + output.join('\n\n') + '\n' : '',
  };
}

if (typeof module !== 'undefined') {
  module.exports = { shiftSubtitles };
}

if (typeof document !== 'undefined') {
  const form = document.querySelector('#shift-form');
  const fileInput = document.querySelector('#subtitle-file');
  const offset = document.querySelector('#offset');
  const result = document.querySelector('#result');
  const download = document.querySelector('#download');
  let generated = null;
  let inputRevision = 0;

  form.addEventListener('input', () => {
    inputRevision += 1;
    generated = null;
    download.hidden = true;
    result.textContent = '';
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const revision = ++inputRevision;
    const file = fileInput.files[0];
    const offsetMs = Math.round(offset.valueAsNumber * 1000);
    generated = null;
    download.hidden = true;
    result.textContent = '字幕を読み込んでいます。';
    if (!file || file.size > 5_000_000 || !Number.isSafeInteger(offsetMs)) {
      result.textContent = '5 MB以下のSRTファイルと、ミリ秒までの調整幅を指定してください。';
      return;
    }

    try {
      const bytes = await file.arrayBuffer();
      if (revision !== inputRevision) return;
      let text;
      try {
        text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
      } catch {
        throw new Error('ファイルをUTF-8で保存し直してください。');
      }
      const shifted = shiftSubtitles(text, offsetMs);
      if (shifted.count === 0) {
        result.textContent = 'すべての字幕が0秒までに終了します。早める秒数を小さくしてください。';
        return;
      }
      generated = { text: shifted.text, name: file.name.replace(/\.srt$/i, '') + '-shifted.srt' };
      result.textContent = `${shifted.count}件の字幕を調整しました。`
        + (shifted.removed ? `0秒までに終了する${shifted.removed}件を省きました。` : '');
      download.hidden = false;
    } catch (error) {
      if (revision === inputRevision) result.textContent = error.message;
    }
  });

  download.addEventListener('click', () => {
    if (!generated) return;
    const url = URL.createObjectURL(new Blob([generated.text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = generated.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
