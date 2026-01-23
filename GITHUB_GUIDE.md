# GitHubへのアップロード手順（トラブルシューティング版）

## ⚠️ エラーへの対処

自動でアップロードを試みましたが、Gitのユーザー設定（名前とメールアドレス）がまだ行われていないため、コミットができませんでした。
以下の手順で設定を行ってから、再度アップロードを試みてください。

### 1. ユーザー情報の登録
ターミナルで以下の2つのコマンドを実行してください（自分の名前とメールアドレスに書き換えてください）。

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 2. ファイルの保存とアップロード
設定ができたら、以下のコマンドを順番に実行することでアップロードが完了します。

```bash
git add .
git commit -m "Initialize project: Relaxing Morning Run Timer with Voice Countdown"
git push -u origin main
```

---

## （参考）通常の手順
次回以降、変更をアップロードする際は以下の手順のみでOKです。

```bash
git add .
git commit -m "変更点の説明"
git push
```
