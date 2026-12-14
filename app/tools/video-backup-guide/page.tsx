import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocalizedUrl } from '@/lib/metadata-helper';

const title = '動画とSRT字幕をセットでバックアップする方法';
const description =
  '元動画と編集前後のSRT字幕をフォルダーにまとめ、別の保存先にコピーする手順と、空き容量があるUSBメモリーに大きな動画を保存できないときの確認方法を紹介します。';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: getLocalizedUrl('/tools/video-backup-guide', 'ja') },
};

export default function VideoBackupGuidePage() {
  return (
    <main lang="ja" dir="ltr" className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
      <article className="space-y-8 leading-relaxed">
        <header className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p>自分で撮影した動画の字幕を直す前に、元動画と元のSRTを一緒に保存しておくと、別の端末に移したあとも字幕を付け直せます。</p>
        </header>

        <section aria-labelledby="backup-steps" className="space-y-3">
          <h2 id="backup-steps" className="text-xl font-semibold">保存して再生確認するまで</h2>
          <ol className="list-decimal space-y-3 pl-6">
            <li>
              1本ずつフォルダーを作り、元動画と元の字幕を入れます。たとえば
              <code className="mx-1 break-all">interview.mp4</code>と
              <code className="mx-1 break-all">interview.srt</code>のように、拡張子を除いた名前をそろえます。
            </li>
            <li>
              <Link href="/ja/tools/srt-time-shift" className="font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300">
                SRT字幕の時間調整ツール
              </Link>
              で補正した字幕は、元の字幕と区別できるように
              <code className="mx-1 break-all">interview-shifted.srt</code>として同じフォルダーに保存します。
            </li>
            <li>フォルダーごと別のドライブやクラウドにコピーします。コピー先で動画を開いて調整済み字幕を選び、冒頭と終盤を再生して映像と字幕が合っているか確認します。</li>
          </ol>
          <p>普段使う端末と別の場所にコピーを1つ保管しておくと、端末や持ち運び用メモリーを紛失したときにも元のデータを取り出せます。</p>
        </section>

        <section aria-labelledby="backup-copy-error" className="space-y-3">
          <h2 id="backup-copy-error" className="text-xl font-semibold">USBメモリーに4 GiB以上の動画をコピーできないとき</h2>
          <p>空き容量が十分でも、「ファイルが大きすぎます」と出たら保存先のファイルシステムを確認します。FAT32で保存できるファイル1本の上限は4 GiB未満です。たとえば空きが20 GBあっても、5 GBのMP4はコピーできません。</p>
          <ol className="list-decimal space-y-2 pl-6">
            <li>Windowsではエクスプローラーで保存先のドライブを右クリックし、「プロパティ」の「ファイル システム」を確認します。MacではFinderでドライブを選び、「情報を見る」の「フォーマット」を確認します。</li>
            <li>FAT32なら、空き容量が十分な手持ちのexFATドライブなどへ、動画とSRTをフォルダーごとコピーします。テレビやカメラにも接続する場合は、その機器が保存先の形式に対応しているか先に確認します。</li>
            <li>コピー先で動画とSRTを開き、冒頭と終盤で再生を確認します。ドライブを初期化すると中のファイルが消えるため、形式を変更する場合は、先に別の保存先に中身をコピーして開けることを確認します。</li>
          </ol>
          <p className="text-sm">
            参考　<a className="underline" href="https://learn.microsoft.com/ja-jp/windows/win32/fileio/filesystem-functionality-comparison">Microsoftのファイルシステム比較</a>
            {' ／ '}
            <a className="underline" href="https://support.apple.com/ja-jp/guide/disk-utility/dskutl1010/mac">Appleのディスク形式の説明</a>
          </p>
        </section>

        <section aria-labelledby="backup-media" className="space-y-3">
          <h2 id="backup-media" className="text-xl font-semibold">保存先を選ぶときの目安</h2>
          <p>手持ちの外付けドライブがあれば、まずフォルダーの合計サイズと空き容量を比べます。PC間で少量の動画や字幕を持ち運ぶならUSBメモリー、長時間の動画を何本も保管するなら容量に余裕のある外付けドライブが候補です。</p>
          <aside aria-labelledby="backup-usb" className="space-y-3 rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
            <h3 id="backup-usb" className="font-semibold">USB-AとUSB-Cを使う場合の一例</h3>
            <p>SanDisk Ultra Dual Drive Go 128GB（SDDDC3-128G-G46）は、USB-AとUSB-Cの両方を備えたUSBメモリーです。接続する端末の端子と、保存するファイルの合計サイズを確認して選びます。</p>
            <p className="text-sm text-slate-700 dark:text-slate-300">Amazonのアソシエイトとして、Clipkeepは適格販売により収入を得ています。</p>
            <a
              href="https://www.amazon.co.jp/dp/B07YYJRXQR/?tag=clipkeepjp-22"
              rel="sponsored"
              className="inline-block rounded-lg bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800 dark:bg-indigo-600"
            >
              広告｜Amazon.co.jpで商品を見る
            </a>
          </aside>
        </section>
      </article>
    </main>
  );
}
