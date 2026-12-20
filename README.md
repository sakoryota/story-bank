# Story Bank (Encrypted PWA for GitHub Pages)

AES-256-GCM暗号化ロック付きの個人用Behavioral Story Bank（スマホのホーム画面アプリ化・PWA対応）です。
Publicリポジトリには暗号文が保存されますが、誰でもダウンロードして合言葉を推測できます。`noindex` はアクセス制御ではありません。推測されにくい、他で使っていない長いランダムな合言葉を設定してください。

「この端末で記憶する」を有効にすると、合言葉はそのブラウザーの `localStorage` に保存されます。信頼できる自分の端末でのみ有効にしてください。

## AI Story Coach

ロック解除後、**AI Chat** からOpenAI APIを使ってSTAR回答の下書きを作成できます。利用には各自のOpenAI APIキーと利用可能なAPIモデルが必要です。APIキーは入力後、開いているタブのメモリ内だけで使われ、保存されません。チャットを閉じるかアプリをロックすると消去されるため、再度開くときは入力し直してください。

送信したチャット内容と選択したストーリーの内容はOpenAIに送信されます。AIの下書きは選択したストーリーの編集欄に反映されますが、自動保存はされません。内容と事実関係を確認してから **Save Changes** を押してください。API利用料やデータの取り扱いはOpenAIのアカウント・設定に従います。APIキーを共有したり、公開リポジトリに書き込んだりしないでください。

## 3分で公開する手順（GitHub Pages）

1. GitHubで新しいリポジトリを作成（例：`story-bank`）
2. このフォルダ内のファイル（`index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`）をアップロードして Commit
3. リポジトリの **Settings → Pages → Branch を `main` / `/ (root)` に設定して Save**
4. 1〜2分後に表示されるURL（`https://<あなたのGitHub ID>.github.io/story-bank/`）をiPhoneのSafariで開く
5. 設定した合言葉を入力してロック解除（「この端末で記憶する」ONなら次回以降1タップ）
6. Safari下の **共有ボタン →「ホーム画面に追加」** でアプリ化完了

## 合言葉を自分専用に変更する方法

ロック解除後、右上の **Backup →「合言葉の変更・GitHub更新用HTML出力」** から新しい合言葉を入力して `index.html` をダウンロードし、GitHub上の `index.html` を上書きすれば変更完了です。
