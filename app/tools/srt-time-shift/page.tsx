import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocalizedUrl } from '@/lib/metadata-helper';

const title = 'SRT字幕の時間を一括調整';
const description = 'SRT字幕が早く出る・遅く出るときに、すべてのタイムコードを秒単位でずらせる無料ツール。字幕ファイルはブラウザー内で処理します。';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: getLocalizedUrl('/tools/srt-time-shift', 'ja') },
};

export default function SrtTimeShiftPage() {
  return (
    <main lang="ja" dir="ltr" className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-prose leading-relaxed">{description}</p>
      <iframe
        title="SRTファイルとずらす秒数の入力"
        src="/tools/srt-time-shift-form.html"
        sandbox="allow-scripts allow-forms allow-downloads"
        className="mt-7 h-[32rem] w-full rounded-2xl border border-slate-200 dark:border-slate-700"
      />
      <p className="mt-4">
        調整した字幕を保存したら、<Link href="/ja/tools/video-backup-guide" className="font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300">
          動画と字幕を一緒にバックアップ
        </Link>できます。
      </p>
      <section className="mt-8 space-y-3 leading-relaxed" aria-labelledby="srt-offset-help">
        <h2 id="srt-offset-help" className="text-xl font-semibold">ずらす秒数の決め方</h2>
        <p>映像より字幕が2秒早く出る場合は「2」を入力します。字幕が1.25秒遅く出る場合は「-1.25」を入力します。たとえば開始時刻が 00:00:05,000 の字幕は、「-1.25」で 00:00:03,750 から表示されます。</p>
        <p>マイナスにずらして開始時刻が0秒を下回る字幕は、0秒から表示します。終了時刻も0秒以下になる字幕は出力から省き、件数を表示します。調整結果は別ファイルとして保存します。動画と一緒に再生して確認できます。</p>
        <p>再生するほどずれが大きくなる場合は、区間ごとの調整や再生速度の補正が必要です。このツールは全字幕に同じ秒数を加減します。</p>
      </section>
    </main>
  );
}
