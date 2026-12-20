# Story Bank (Encrypted PWA for GitHub Pages)

AES-256-GCM暗号化ロック付きの個人用Behavioral Story Bank（スマホのホーム画面アプリ化・PWA対応）です。
Publicリポジトリには暗号文が保存されますが、誰でもダウンロードして合言葉を推測できます。`noindex` はアクセス制御ではありません。推測されにくい、他で使っていない長いランダムな合言葉を設定してください。

「この端末で記憶する」を有効にすると、合言葉はそのブラウザーの `localStorage` に保存されます。信頼できる自分の端末でのみ有効にしてください。

## AI Story Coach

ロック解除後、**AI Chat** からCloudflare Worker経由でGoogle Gemini APIを使ってSTAR回答の下書きを作成できます。Gemini APIキーはWorker側のSecretにのみ保存し、サイトには入力しません。Worker URLはこのブラウザーの `localStorage` に保存されます（APIキーは保存されません）。

### Cloudflare Worker の初回設定

1. Wrangler実行に必要なNode.js/npmをインストール（macOS + Homebrew）: `brew install node`
2. `node --version`、`npm --version`、`npx --version` でインストールを確認
3. CloudflareアカウントでWranglerにログイン: `npx wrangler login`
4. このリポジトリをローカルに用意し、そのルートディレクトリへ移動（すでにclone済みならそのフォルダを使う）
5. リポジトリのルートからWorkerをデプロイ: `npx wrangler deploy --config cloudflare/wrangler.toml`
6. Gemini APIキーをWorker Secretとして登録: `npx wrangler secret put GEMINI_API_KEY --config cloudflare/wrangler.toml`
7. 発行された `https://story-bank-ai.<account>.workers.dev` のURLをサイト内AI Chatの **Cloudflare Worker URL** に入力（この端末に保存されます）

WorkerはStory BankのGitHub Pages originのみブラウザーから許可し、IP単位で毎分10リクエストに制限します。Origin制限はブラウザー向けの制約であり、単独の認証ではありません。念のためGoogle側でAPI利用量・課金アラートも設定してください。チャットと選択したストーリーはGemini APIに送信されます。GeminiアプリのサブスクリプションとGemini APIの利用枠・課金が別の場合があります。

AIの下書きは選択したストーリーの編集欄に反映されますが、自動保存はされません。内容と事実関係を確認してから **Save Changes** を押してください。APIキーをサイトや公開リポジトリに書き込まないでください。

## 3分で公開する手順（GitHub Pages）

1. GitHubで新しいリポジトリを作成（例：`story-bank`）
2. このフォルダ内のファイル（`index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`）をアップロードして Commit
3. リポジトリの **Settings → Pages → Branch を `main` / `/ (root)` に設定して Save**
4. 1〜2分後に表示されるURL（`https://<あなたのGitHub ID>.github.io/story-bank/`）をiPhoneのSafariで開く
5. 設定した合言葉を入力してロック解除（「この端末で記憶する」ONなら次回以降1タップ）
6. Safari下の **共有ボタン →「ホーム画面に追加」** でアプリ化完了

## 合言葉を自分専用に変更する方法

ロック解除後、右上の **Backup →「合言葉の変更・GitHub更新用HTML出力」** から新しい合言葉を入力して `index.html` をダウンロードし、GitHub上の `index.html` を上書きすれば変更完了です。
