import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocalizedUrl } from '@/lib/metadata-helper';
import CardForm from './card-form';

const title = 'Sony ZV-E10 IIの動画撮影に必要なSDカード｜設定と時間から判定';
export const metadata: Metadata = {
  title,
  description: 'ZV-E10 IIの60p動画を撮るとき、手持ちのSDカードの速度と容量が足りるかをSonyの公表値で確認できます。',
  alternates: { canonical: getLocalizedUrl('/tools/zv-e10-ii-sd-card', 'ja') },
};
const guide = 'https://helpguide.sony.net/ilc/2430/v1/ja/contents/';
export default function CardPage() {
  return <main lang="ja" dir="ltr" className="mx-auto max-w-3xl space-y-7 px-4 py-12">
    <h1 className="text-3xl font-bold">ZV-E10 IIの動画撮影に必要なSDカード</h1>
    <p>撮影設定と予定時間を選んで、手持ちのカードの速度と容量を確認できます。Sony ZV-E10 II（ZV-E10M2）の通常動画・60pが対象です。</p>
    <CardForm />
    <section className="space-y-2"><h2 className="text-xl font-bold">4Kで60分撮る場合</h2>
      <p>XAVC S 4K・60p・200Mbps、プロキシー切ではU3以上。空の64GBは約35分、128GBは約70分です。XAVC S-I 4K・600MbpsではV90以上が必要で、同じ128GBでも約25分になります。</p>
      <p>表の時間は収録できる合計の目安です。撮影内容によって変動し、連続撮影時間は本体の温度や電源にも左右されます。</p>
      <p>出典　<a className="underline" href={guide + '0002H_usable_memory_card.html'}>Sony 対応カード一覧</a> ／ <a className="underline" href={guide + '1003C_recordable_time_movie.html'}>Sony 記録可能時間</a></p>
    </section>
    <Link className="underline" href="/ja/tools/video-backup-guide">撮影後の動画と字幕をバックアップする方法</Link>
  </main>;
}
