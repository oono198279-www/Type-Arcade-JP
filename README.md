# TYPE ARCADE JP

日本語ローマ字入力対応の、タイピング練習＆60秒スコアアタックゲームです。外部API・外部ライブラリ・サーバーを使わない静的Webアプリとして作られています。

## ローカル実行

```sh
npm run serve
```

ブラウザで `http://localhost:4173/` を開いてください。ES Modulesを使うため、`index.html` の直接オープンではなくHTTPサーバー経由で実行します。

## テスト

```sh
npm test
```

テスト対象はローマ字の代替入力、拗音・促音・撥音・長音・記号、180問の件数と入力可能性、出題キューの重複防止、保存データの異常系です。

## 公開

初回オンライン起動でオフライン用ファイルを保存します。更新時は
`sw.js` のキャッシュバージョンを変更してください。新しい版は既存の
プレイ画面をすべて閉じた後に有効になります。

GitHub Pagesではリポジトリルートを公開元に設定できます。すべて相対パスで参照しているため、`/Type-Arcade-JP/` 配下で動作します。Public化とPages有効化は、公開承認後に実施してください。

## プライバシー

プレイ記録と設定はブラウザの `localStorage` にのみ保存します。外部送信はありません。

## PWA Toolbox登録準備

公開後に使用する登録案は [`docs/pwa-toolbox-registration-proposal.md`](./docs/pwa-toolbox-registration-proposal.md) にあります。このリポジトリのREV_1ではToolbox側を変更しません。
