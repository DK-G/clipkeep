import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocalizedUrl } from '@/lib/metadata-helper';
import { presets } from '@/lib/zv-e10-ii-card';
import CardForm from './card-form';

const title = 'ZV-E10 IIのSDカードは何分撮れる？64GB・128GBの撮影時間';
export const metadata: Metadata = {
  title,
  description: 'Sony ZV-E10 II（ZV-E10M2）の4K・HD 60pで、64GBと128GBのSDカードに何分記録できるかを比較。U3・V60・V90の使い分けを確認し、撮影予定に必要な容量と速度を判定できます。',
  alternates: { canonical: getLocalizedUrl('/tools/zv-e10-ii-sd-card', 'ja') },
};
const guide = 'https://helpguide.sony.net/ilc/2430/v1/ja/contents/';
export default function CardPage() {
  return <main lang="ja" dir="ltr" className="mx-auto max-w-3xl space-y-7 px-4 py-12">
    <h1 className="text-3xl font-bold">ZV-E10 IIの動画撮影に必要なSDカード</h1>
    <p>Sony ZV-E10 II（ZV-E10M2）の4K・60pをXAVC S 4K・200Mbpsで撮ると、64GBは約35分、128GBは約70分が目安です（プロキシー切）。<a className="underline" href="#recording-times">設定別の撮影時間</a>を比べたり、予定に合うカードの速度と容量を判定したりできます。</p>
    <section className="space-y-2" aria-labelledby="card-speed">
      <h2 id="card-speed" className="text-xl font-bold">4K 60pのSDカードはU3・V60・V90のどれが必要？</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li><strong>U3以上</strong>を使うのは、プロキシー切のXAVC S 4K・XAVC HS 4K。SDHCとSDXCに対応します。</li>
        <li><strong>V60以上のSDXC</strong>が必要なのは、プロキシー入のXAVC S 4K・XAVC HS 4Kです。</li>
        <li><strong>V90以上のSDXC</strong>が必要なのは、XAVC S-I 4Kです。この記録方式ではプロキシーを使えません。</li>
      </ul>
      <p>通常動画の条件です。カメラの記録方式とプロキシー設定を確認し、下のフォームで速度と容量を合わせて判定できます。</p>
    </section>
    <CardForm />
    <section className="space-y-3" aria-labelledby="recording-times">
      <h2 id="recording-times" className="scroll-mt-20 text-xl font-bold">64GB・128GBに記録できる時間</h2>
      <p>通常動画の60p、プロキシー切での目安です。Sony製カードをカメラでフォーマットした場合の、動画ファイルの合計時間を示します。</p>
      <table className="w-full text-sm sm:text-base" aria-labelledby="recording-times">
        <thead className="border-b border-slate-300 dark:border-slate-700">
          <tr>
            <th scope="col" className="p-2 text-left">記録方式・ビットレート</th>
            <th scope="col" className="p-2 text-right">64GB</th>
            <th scope="col" className="p-2 text-right">128GB</th>
          </tr>
        </thead>
        <tbody>
          {presets.map(({ codec, rate, minutes: [small, large] }) => (
            <tr key={`${codec}-${rate}`} className="border-b border-slate-200 dark:border-slate-800">
              <th scope="row" className="p-2 text-left font-medium">{codec}・{rate} Mbps</th>
              <td className="whitespace-nowrap p-2 text-right tabular-nums">{small}分</td>
              <td className="whitespace-nowrap p-2 text-right tabular-nums">{large}分</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>4Kを合計60分撮るなら、XAVC S 4K・200Mbpsでは128GB・U3以上が候補です。XAVC S-I 4K・600MbpsではV90以上が必要で、128GBに収まるのは約25分です。</p>
      <p>記録時間は撮影内容やカードによって変わります。1回の連続撮影は本体温度や電源にも左右されるため、長回しの前には実際の設定で試し撮りしてください。</p>
      <p>出典　<a className="underline" href={guide + '0002H_usable_memory_card.html'}>Sony 対応カード一覧</a> ／ <a className="underline" href={guide + '1003C_recordable_time_movie.html'}>Sony 記録可能時間</a></p>
    </section>
    <Link className="underline" href="/ja/tools/video-backup-guide">撮影後の動画と字幕をバックアップする方法</Link>
  </main>;
}
