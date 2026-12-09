// Sony ZV-E10M2 help guide, normal movie recording at 60p with proxy recording off.
export const presets = [
  { codec: 'XAVC S 4K', rate: 200, minutes: [35, 70] },
  { codec: 'XAVC S 4K', rate: 150, minutes: [45, 95] },
  { codec: 'XAVC HS 4K', rate: 200, minutes: [35, 70] },
  { codec: 'XAVC HS 4K', rate: 150, minutes: [45, 95] },
  { codec: 'XAVC HS 4K', rate: 100, minutes: [65, 130] },
  { codec: 'XAVC HS 4K', rate: 75, minutes: [85, 170] },
  { codec: 'XAVC HS 4K', rate: 45, minutes: [130, 270] },
  { codec: 'XAVC S HD', rate: 50, minutes: [120, 250] },
  { codec: 'XAVC S HD', rate: 25, minutes: [200, 420] },
  { codec: 'XAVC S-I 4K', rate: 600, minutes: [10, 25] },
  { codec: 'XAVC S-I HD', rate: 222, minutes: [30, 65] },
];

export function isIntra(codec: string) {
  return codec.startsWith('XAVC S-I');
}

export function assessCard(preset: typeof presets[number], proxy: boolean, planned: number,
  capacity: string, marking: string, cameraRemaining?: number) {
  const required = isIntra(preset.codec) ? 'V90' : proxy && preset.codec.endsWith('4K') ? 'V60' : 'U3';
  const speedLabels = ['U3', 'V60', 'V90'];
  const missing = capacity === 'none';
  const knownSpeed = marking !== 'unknown';
  const speedOK = knownSpeed && speedLabels.indexOf(marking) >= speedLabels.indexOf(required);
  const [small, large] = preset.minutes;
  const official = capacity === '64' ? small : capacity === '128' ? large : undefined;
  const remaining = missing ? undefined : cameraRemaining ?? (proxy ? undefined : official);
  const short = remaining !== undefined && remaining < planned;
  const needsCard = missing || (knownSpeed && !speedOK) || short;
  const verdict = needsCard ? 'カードの追加・交換を検討' :
    speedOK && remaining !== undefined ? '手持ちのカードで撮影できる目安です' : 'カードの表記・カメラの残量を確認';
  return { required, remaining, speedOK, knownSpeed, needsCard, verdict,
    candidate128: needsCard && !proxy && planned <= large };
}
