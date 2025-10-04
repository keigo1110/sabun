# SABUN - 音声文字起こし校正ツール

日本語の音声文字起こし原稿を行単位でAI提案 → インライン diff → 受け入れ（Accept）/却下（Reject）/手直し → 確定できる校正ツールです。

## 概要

- **用途**: 日本語の音声文字起こし原稿を行単位（文単位）で AI 提案 → インライン diff → 受け入れ（Accept）/却下（Reject）/手直し → 確定
- **製品名**: SABUN
- **非ログイン（MVP）**: OpenAI API キーのみで利用。保存はブラウザ LocalStorage

## 主な機能

- 📝 **文単位セグメンテーション**: 句読点や改行で自動分割、長文は適切な位置で強制分割
- 🤖 **AI校正提案**: OpenAI APIを使用した高精度な校正提案
- 🔍 **インライン diff表示**: Monaco Editorによる視覚的な差分表示
- ✅ **Accept/Reject操作**: 提案の受け入れ・却下・手直し
- 📚 **グロッサリ機能**: ユーザー辞書による用語統一
- ⚙️ **設定カスタマイズ**: モデル選択、コンテキスト幅、スタイル方針の調整
- 💾 **自動保存**: LocalStorageによる作業内容の自動保存

## 技術スタック

- **フロントエンド**: Next.js 14 (App Router) / React 18 / TypeScript
- **状態管理**: Zustand
- **スタイリング**: Tailwind CSS
- **エディタ**: Monaco Editor (`@monaco-editor/react`)
- **差分表示**: `diff-match-patch`
- **AI API**: OpenAI JS SDK (Responses API / Chat Completions)
- **デプロイ**: Vercel

## セットアップ

### 前提条件

- Node.js 18以上
- OpenAI API キー

### インストール

1. リポジトリをクローン
```bash
git clone <repository-url>
cd kosei
```

2. 依存関係をインストール
```bash
cd web
npm install
```

3. 環境変数を設定
```bash
cp .env.example .env.local
```

`.env.local`ファイルを編集してOpenAI APIキーを設定：
```
OPENAI_API_KEY=sk-your-api-key-here
# 任意: サーバー既定モデル（GUIより優先される）
# OPENAI_MODEL=gpt-5-nano-2025-08-07
```

4. 開発サーバーを起動
```bash
npm run dev
```

5. ブラウザで `http://localhost:3000` にアクセス

## 使用方法

### 基本的なワークフロー

1. **テキスト入力**: 音声文字起こし原稿を貼り付け、ドラッグ&ドロップ、またはファイル選択で読み込み
2. **文作成**: 「文を作成」ボタンでテキストを文単位にセグメンテーション
3. **校正提案**: 左ペインの文をクリックして選択し、「Suggest」ボタンでAI校正提案を生成
4. **差分確認**: 右ペインでインライン diffを確認し、提案内容を検討
5. **確定操作**: 
   - **Accept**: 提案を採用
   - **Reject**: 提案を却下
   - **Edit**: 手動で編集してから確定
6. **エクスポート**: 確定したテキストをファイルとして出力

### 主要機能

#### グロッサリ（ユーザー辞書）
- ヘッダーの「グロッサリ」から用語辞書を管理
- `誤変換 → 正しい表記` の形式で登録
- 完全一致・正規表現でのマッチングに対応

#### 設定
- ヘッダーの「設定」から以下を調整可能：
  - **モデル**: 使用するOpenAIモデル（推奨: `gpt-5-nano-2025-08-07`）
  - **コンテキスト**: 前後文脈の文数（既定: 前5文、後2文）
  - **並列度**: 同時処理する文数（既定: 3文）
  - **スタイル方針**: 校正時の方針設定

#### 原文表示
- ヘッダーの「原文」から現在の確定文を確認
- 「新規ドキュメント」で新しい作業を開始

## プロジェクト構成

```
web/
├── app/                    # Next.js App Router
│   ├── api/suggest/        # AI提案生成API
│   ├── layout.tsx         # ルートレイアウト
│   └── page.tsx           # メインUI
├── components/            # Reactコンポーネント
│   ├── Editor.tsx         # 初期入力エディタ
│   ├── SegmentList.tsx    # 文リスト（左ペイン）
│   ├── DiffView.tsx       # 差分表示（右ペイン）
│   ├── InlineDiff.tsx     # Monaco DiffEditor
│   ├── Toolbar.tsx        # 操作ツールバー
│   ├── GlossaryPanel.tsx  # グロッサリ管理
│   ├── SettingsPanel.tsx  # 設定パネル
│   └── OriginalViewer.tsx # 原文表示
├── lib/                   # ユーティリティ
│   ├── store.ts           # Zustandストア
│   ├── segment.ts         # セグメンテーション
│   ├── diff.ts            # 差分計算
│   └── schema.ts          # JSON Schema
├── types/                 # 型定義
└── styles/                # スタイル
```

## 開発

### 利用可能なスクリプト

```bash
npm run dev      # 開発サーバー起動 (http://localhost:3000)
npm run build    # プロダクションビルド
npm run start    # プロダクションサーバー起動
npm run lint     # ESLint実行
```

### デプロイ（Vercel）

1. Vercelにプロジェクトをインポート
2. 環境変数を設定：
   - `OPENAI_API_KEY` (必須)
   - `OPENAI_MODEL` (任意)
3. デプロイ実行

## ライセンス

このプロジェクトはMITライセンスの下で公開されています。

## 貢献

バグ報告や機能要望は、GitHubのIssuesでお知らせください。

## 注意事項

- OpenAI APIの利用にはAPIキーが必要です
- API利用料金はOpenAIの料金体系に従います
- データはブラウザのLocalStorageに保存されます（プライベートブラウジングモードでは保存されません）
