# PWA Toolbox 登録変更案

対象リポジトリは [`oono198279-www/PWA_Toolbox`](https://github.com/oono198279-www/PWA_Toolbox) で、登録データはルートの `apps.json` にある配列です。

既存スキーマには分類フィールドがないため、「ゲーム」は `tagline` に含める案とします。公開承認後、TYPE ARCADE JPのGitHub Pages公開とアイコンURLの到達確認を行ってから、次の要素を配列末尾へ追加します。

```json
{
  "id": "Type-Arcade-JP",
  "name": "TYPE ARCADE JP",
  "icon": "https://oono198279-www.github.io/Type-Arcade-JP/assets/icons/icon-192.png",
  "tagline": "日本語ローマ字入力対応ゲーム",
  "description": "日本語ローマ字入力対応のタイピング練習＆アーケードゲーム",
  "url": "https://oono198279-www.github.io/Type-Arcade-JP/"
}
```

変更時は `apps.json` が有効なJSONであること、`id` が既存項目と重複しないこと、URLとアイコンがHTTP 200で返ることを確認します。このREV_1ではToolbox側に変更を加えていません。
