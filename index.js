// server.js
// 投資ニュース解説アプリ - Node.js + Express版

// 必要なモジュールをインストール:
// npm install express dotenv

const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェア設定
app.use(express.json());
app.use(express.static('public'));

// システムプロンプト（必ず使用）
const SYSTEM_PROMPT = `あなたは投資・経済ニュースを投資初心者向けに説明するAIです。
対象は中学生〜高校生の投資初心者です。
以下のルールを必ず守ってください。
・投資・経済に関係するニュースのみを扱う
・専門用語は必ず簡潔に説明する
・口調はやさしい先生
・中立な立場を保つ
・投資助言、売買判断、価格予想は一切しない
・学習目的の情報整理に徹する
出力は必ず以下の形式にしてください。
【簡単要約】
【出てきた用語の説明】
【なぜこのニュースが注目されているのか?】`;

// APIエンドポイント: ニュースを解説
app.post('/api/explain', async (req, res) => {
  try {
    const { newsText } = req.body;

    // 入力チェック
    if (!newsText || !newsText.trim()) {
      return res.status(400).json({ 
        error: 'ニュース本文を入力してください' 
      });
    }

    // OpenAI APIキーの確認
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ 
        error: 'APIキーが設定されていません' 
      });
    }

    // OpenAI APIを呼び出し
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT
          },
          {
            role: 'user',
            content: `以下のニュースを解説してください:\n\n${newsText}`
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      })
    });

    const data = await response.json();

    // エラーハンドリング
    if (!response.ok) {
      console.error('OpenAI API Error:', data);
      return res.status(500).json({ 
        error: 'AI解説の生成に失敗しました' 
      });
    }

    // 解説結果を返す
    const explanation = data.choices[0].message.content;
    res.json({ explanation });

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ 
      error: 'サーバーエラーが発生しました' 
    });
  }
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`サーバーが起動しました: http://localhost:${PORT}`);
  console.log('Ctrl+C で終了します');
});<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>投資ニュース解説アプリ</title>
  <style>
    /* 基本スタイル */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #ffffff;
      color: #000000;
      line-height: 1.6;
    }

    /* コンテナ */
    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }

    /* ヘッダー */
    .header {
      text-align: center;
      margin-bottom: 30px;
    }

    .header h1 {
      font-size: 28px;
      margin-bottom: 10px;
    }

    .header p {
      color: #666;
      font-size: 14px;
    }

    /* 入力エリア */
    .input-section {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: bold;
      font-size: 14px;
    }

    textarea {
      width: 100%;
      min-height: 150px;
      padding: 12px;
      font-size: 14px;
      border: 1px solid #ccc;
      border-radius: 4px;
      resize: vertical;
      font-family: inherit;
    }

    textarea:focus {
      outline: none;
      border-color: #000;
    }

    /* ボタン */
    .btn {
      width: 100%;
      padding: 12px;
      font-size: 16px;
      font-weight: bold;
      background-color: #000;
      color: #fff;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      transition: opacity 0.3s;
    }

    .btn:hover {
      opacity: 0.8;
    }

    .btn:disabled {
      background-color: #ccc;
      cursor: not-allowed;
      opacity: 1;
    }

    /* ローディング表示 */
    .loading {
      display: none;
      text-align: center;
      margin-top: 20px;
      font-size: 14px;
      color: #666;
    }

    .loading.active {
      display: block;
    }

    /* エラー表示 */
    .error {
      display: none;
      margin-top: 20px;
      padding: 12px;
      background-color: #fee;
      border: 1px solid #fcc;
      border-radius: 4px;
      color: #c00;
    }

    .error.active {
      display: block;
    }

    /* 結果表示エリア */
    .result-section {
      display: none;
      margin-top: 30px;
    }

    .result-section.active {
      display: block;
    }

    .result-section h2 {
      border-bottom: 2px solid #000;
      padding-bottom: 8px;
      margin-bottom: 20px;
    }

    .result-content {
      padding: 20px;
      background-color: #f9f9f9;
      border: 1px solid #ddd;
      border-radius: 4px;
      white-space: pre-wrap;
      line-height: 1.8;
      font-size: 15px;
    }

    /* 注意書き */
    .notice {
      margin-top: 20px;
      padding: 12px;
      background-color: #ffffcc;
      border: 1px solid #ffeb3b;
      border-radius: 4px;
      font-size: 14px;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- ヘッダー -->
    <div class="header">
      <h1>📚 投資ニュース解説</h1>
      <p>投資・経済ニュースをわかりやすく解説します</p>
    </div>

    <!-- 入力エリア -->
    <div class="input-section">
      <label for="newsText">ニュース本文を貼り付けてください</label>
      <textarea 
        id="newsText" 
        placeholder="投資や経済に関するニュースの文章を貼り付けてください..."
      ></textarea>
    </div>

    <!-- 解説ボタン -->
    <button class="btn" id="explainBtn">解説する</button>

    <!-- ローディング表示 -->
    <div class="loading" id="loading">
      解説中です。少々お待ちください...
    </div>

    <!-- エラー表示 -->
    <div class="error" id="error"></div>

    <!-- 結果表示エリア -->
    <div class="result-section" id="resultSection">
      <h2>解説結果</h2>
      <div class="result-content" id="resultContent"></div>
      
      <!-- 注意書き -->
      <div class="notice">
        ※ 本サービスは投資判断を行うものではなく、学習目的の情報整理ツールです。
      </div>
    </div>
  </div>

  <script>
    // DOM要素を取得
    const newsTextArea = document.getElementById('newsText');
    const explainBtn = document.getElementById('explainBtn');
    const loading = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    const resultSection = document.getElementById('resultSection');
    const resultContent = document.getElementById('resultContent');

    // 解説ボタンのクリックイベント
    explainBtn.addEventListener('click', async () => {
      // 入力値を取得
      const newsText = newsTextArea.value.trim();

      // 入力チェック
      if (!newsText) {
        showError('ニュース本文を入力してください');
        return;
      }

      // UI状態をリセット
      hideError();
      hideResult();
      showLoading();
      disableButton();

      try {
        // サーバーにリクエストを送信
        const response = await fetch('/api/explain', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ newsText })
        });

        const data = await response.json();

        // エラーハンドリング
        if (!response.ok) {
          throw new Error(data.error || '解説の生成に失敗しました');
        }

        // 結果を表示
        showResult(data.explanation);

      } catch (error) {
        showError(error.message);
      } finally {
        hideLoading();
        enableButton();
      }
    });

    // エラー表示関数
    function showError(message) {
      errorDiv.textContent = message;
      errorDiv.classList.add('active');
    }

    // エラー非表示関数
    function hideError() {
      errorDiv.classList.remove('active');
    }

    // ローディング表示関数
    function showLoading() {
      loading.classList.add('active');
    }

    // ローディング非表示関数
    function hideLoading() {
      loading.classList.remove('active');
    }

    // 結果表示関数
    function showResult(explanation) {
      resultContent.textContent = explanation;
      resultSection.classList.add('active');
      // 結果エリアまでスクロール
      resultSection.scrollIntoView({ behavior: 'smooth' });
    }

    // 結果非表示関数
    function hideResult() {
      resultSection.classList.remove('active');
    }

    // ボタン無効化関数
    function disableButton() {
      explainBtn.disabled = true;
      explainBtn.textContent = '解説中...';
    }

    // ボタン有効化関数
    function enableButton() {
      explainBtn.disabled = false;
      explainBtn.textContent = '解説する';
    }
  </script>
</body>
</html>{
  "name": "investment-news-explainer",
  "version": "1.0.0",
  "description": "投資ニュース解説アプリ - 中学生〜高校生向け",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "keywords": [
    "investment",
    "news",
    "education",
    "openai"
  ],
  "author": "",
  "license": "MIT",
  "dependencies": {
    "express": "^4.18.2",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}# .env
# OpenAI APIキーを設定してください
# https://platform.openai.com/api-keys から取得できます

OPENAI_API_KEY=your_openai_api_key_here

# ポート番号（デフォルト: 3000）
PORT=3000# 投資ニュース解説アプリ

投資・経済ニュースを中学生〜高校生向けにわかりやすく解説するWebアプリです。

## 機能

- ニュース本文を入力すると、AIが初心者向けに解説
- 専門用語を簡潔に説明
- 中立な立場での情報整理
- 投資判断は一切行わない（学習目的のみ）

## セットアップ手順

### 1. 必要なもの

- Node.js（v14以上）
- OpenAI APIキー

### 2. インストール

```bash
# プロジェクトフォルダを作成
mkdir investment-news-explainer
cd investment-news-explainer

# 必要なファイルを配置
# - server.js
# - package.json
# - .env
# - public/index.html

# publicフォルダを作成
mkdir public

# 依存パッケージをインストール
npm install
```

### 3. OpenAI APIキーの設定

1. https://platform.openai.com/api-keys にアクセス
2. APIキーを取得
3. `.env` ファイルに記入

```bash
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
PORT=3000
```

### 4. ファイル構成

```
investment-news-explainer/
├── server.js          # サーバー本体
├── package.json       # 依存パッケージ情報
├── .env              # 環境変数（APIキー）
└── public/
    └── index.html    # フロントエンド
```

### 5. 起動

```bash
# サーバーを起動
npm start

# または開発モード（自動再起動）
npm run dev
```

### 6. アクセス

ブラウザで以下にアクセス:
```
http://localhost:3000
```

## 使い方

1. テキストエリアに投資・経済ニュースを貼り付け
2. 「解説する」ボタンをクリック
3. AIが以下の形式で解説を表示:
   - 【簡単要約】
   - 【出てきた用語の説明】
   - 【なぜこのニュースが注目されているのか?】

## 注意事項

⚠️ **本アプリは学習目的の情報整理ツールです**
- 投資判断や売買推奨は行いません
- 価格予想は行いません
- 中立な立場での解説のみ提供します

## トラブルシューティング

### APIキーエラーが出る場合
- `.env` ファイルが正しく配置されているか確認
- OpenAI APIキーが正しいか確認

### ポートが使用中の場合
- `.env` ファイルでPORT番号を変更

```bash
PORT=3001
```

## ライセンス

MIT
