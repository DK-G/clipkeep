'use client';

import { useState, type FormEvent } from 'react';
import { assessCard, isIntra, presets } from '@/lib/zv-e10-ii-card';
import { trackEvent } from '@/lib/analytics/gtag';

const control = 'mt-1 block w-full rounded-lg border border-slate-400 bg-white p-2 text-slate-900';
const tag = process.env.NEXT_PUBLIC_SD_CARD_AMAZON_TAG || 'clipkeepjp-22';

export default function CardForm() {
  const [index, setIndex] = useState(0);
  const [proxy, setProxy] = useState(false);
  const [capacity, setCapacity] = useState('64');
  const [result, setResult] = useState<ReturnType<typeof assessCard> | null>(null);
  const [planned, setPlanned] = useState(60);
  const preset = presets[index];
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const duration = Number(data.get('duration'));
    const remaining = data.get('remaining');
    const assessment = assessCard(preset, proxy, duration, capacity, String(data.get('marking')),
      remaining ? Number(remaining) : undefined);
    setResult(assessment);
    setPlanned(duration);
    trackEvent('sd_card_result', { required_class: assessment.required, needs_card: assessment.needsCard });
  }
  const smallerCardFits = !proxy && planned <= preset.minutes[0];
  const candidateGB = smallerCardFits ? 64 : 128;
  const query = smallerCardFits ? 'SDXC 64GB ' + result?.required :
    result?.required === 'V90' ? 'Nextorage NX-F2PRO128G' :
    result?.required === 'V60' ? 'Nextorage NX-F2SE128G' : 'SanDisk SDSDXXD-128G-GN4IN';
  return <div className="space-y-5">
    <form onChange={() => setResult(null)} onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-300 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>記録方式・ビットレート（60p）
          <select className={control} value={index} onChange={e => {
            const next = Number(e.target.value);
            setIndex(next);
            if (isIntra(presets[next].codec)) setProxy(false);
          }}>
            {presets.map((p, i) => <option key={i} value={i}>{p.codec}・{p.rate} Mbps</option>)}
          </select>
        </label>
        <label>撮影予定の合計（分）<input className={control} name="duration" type="number" min="1" step="1" required defaultValue="60" /></label>
      </div>
      <label className="block"><input type="checkbox" checked={proxy} disabled={isIntra(preset.codec)} onChange={e => setProxy(e.target.checked)} /> プロキシーも記録する{isIntra(preset.codec) && '（この記録方式では使用不可）'}</label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>手持ちのSDXCカード
          <select className={control} value={capacity} onChange={e => setCapacity(e.target.value)}>
            <option value="64">64GB</option><option value="128">128GB</option>
            <option value="other">その他の容量</option><option value="none">持っていない</option>
          </select>
        </label>
        {capacity !== 'none' && <label>カード表面の速度表示
          <select className={control} name="marking" defaultValue="unknown">
            <option value="unknown">未確認</option><option value="low">U1・Class 10のみ</option>
            <option value="U3">U3</option><option value="V60">U3・V60</option><option value="V90">U3・V90</option>
          </select>
        </label>}
      </div>
      {capacity !== 'none' && <label className="block">カメラに表示された残り撮影時間（分・任意）
        <input className={control} name="remaining" type="number" min="0" step="1" placeholder="使用中のカードは現在の設定で確認" />
        <span className="text-sm">空欄の場合は空のカードとして判定します。プロキシー使用時やその他の容量では、カメラの表示を入力してください。</span>
      </label>}
      <button className="rounded-lg bg-indigo-700 px-5 py-2 font-semibold text-white" type="submit">カードを判定する</button>
    </form>
    <div aria-live="polite">{result && <section className="space-y-3 rounded-xl border border-indigo-300 p-5">
      <h2 className="text-xl font-bold">{result.verdict}</h2>
      <p>必要な速度は {result.required} 以上です。{capacity !== 'none' && (result.knownSpeed ? result.speedOK ? '選んだカードは速度条件を満たします。' : '選んだカードは速度が不足します。' : 'カード表面の速度表示を確認してください。')}</p>
      {result.remaining !== undefined && <p>撮影時間の目安は約{result.remaining}分。予定の{planned}分に対し、{result.remaining >= planned ? '余裕は約' + (result.remaining - planned) + '分です。' : '約' + (planned - result.remaining) + '分不足します。'}</p>}
      {proxy ? <p>プロキシーの容量も必要です。使用するカードでカメラの残り時間を確認してください。</p> :
        <p>空の64GBは約{preset.minutes[0]}分、128GBは約{preset.minutes[1]}分です。{planned > preset.minutes[1] && '128GBを1枚使う場合は不足します。カード交換または記録設定の変更を検討してください。'}</p>}
      {result.needsCard && (result.candidate128 || (proxy && planned <= preset.minutes[1])) && <aside className="space-y-2 border-t pt-3">
        <p>{proxy ? '速度条件を満たす128GBの例です。予定時間が収まるかは購入前に別途確認してください。' : '公表値で予定時間が収まる候補は' + candidateGB + 'GBです。商品ページで容量と速度表示を確認してください。'}</p>
        <p className="text-sm">Amazonのアソシエイトとして、Clipkeepは適格販売により収入を得ています。</p>
        <a className="font-semibold text-indigo-700 underline dark:text-indigo-300" rel="sponsored" href={'https://www.amazon.co.jp/s?' + new URLSearchParams({ k: query, tag })}
          onClick={() => trackEvent('sd_card_amazon_click', { model: query })}>広告｜Amazonで{query}を探す</a>
      </aside>}
    </section>}</div>
  </div>;
}
