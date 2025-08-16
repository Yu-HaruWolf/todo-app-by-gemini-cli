// 必要なモジュールをインポート
const express = require('express'); // Webフレームワーク
const cors = require('cors');       // CORS（クロスオリジンリソース共有）を有効にするミドルウェア
const fs = require('fs');           // ファイルシステムを操作するためのモジュール
const path = require('path');       // ファイルパスを操作するためのモジュール

// Expressアプリケーションのインスタンスを作成
const app = express();

// 定数の設定
const PORT = 3001; // サーバーがリッスンするポート番号
const DB_PATH = path.join(__dirname, 'db.json'); // データベースとして使用するJSONファイルのパス

// ミドルウェアの設定
app.use(cors()); // すべてのオリジンからのリクエストを許可するCORSミドルウェアを適用
app.use(express.json()); // リクエストボディのJSONをパースするためのミドルウェアを適用

// --- データ操作のためのヘルパー関数 ---

/**
 * db.jsonからデータを読み込む関数
 * @returns {object} パースされたJSONデータ
 */
const readData = () => {
  const rawData = fs.readFileSync(DB_PATH); // 同期的にファイルを読み込む
  return JSON.parse(rawData); // JSON文字列をオブジェクトにパースして返す
};

/**
 * db.jsonにデータを書き込む関数
 * @param {object} data 書き込むデータ
 */
const writeData = (data) => {
  // 同期的にファイルに書き込む。null, 2で整形されたJSON文字列にする
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

// --- APIエンドポイントの定義 ---

// [GET] /api/todos - すべてのTODOを取得
app.get('/api/todos', (req, res) => {
  const data = readData();
  res.json(data.todos); // TODOリストをJSON形式で返す
});

// [POST] /api/todos - 新しいTODOを追加
app.post('/api/todos', (req, res) => {
  const data = readData();
  const newTodo = {
    id: Date.now(), // IDとして現在時刻のタイムスタンプを使用
    text: req.body.text, // リクエストボディからTODOのテキストを取得
    completed: false, // 新しいTODOは未完了
  };
  data.todos.push(newTodo); // TODOリストに新しいTODOを追加
  writeData(data); // データをファイルに書き込む
  res.status(201).json(newTodo); // ステータス201 (Created) と新しいTODOを返す
});

// [PUT] /api/todos/:id - 指定されたIDのTODOを更新
app.put('/api/todos/:id', (req, res) => {
  const data = readData();
  const todoId = parseInt(req.params.id, 10); // URLからIDを取得し、数値に変換
  const todoIndex = data.todos.findIndex(t => t.id === todoId); // IDに対応するTODOのインデックスを検索

  if (todoIndex !== -1) {
    // TODOが見つかった場合
    data.todos[todoIndex] = { ...data.todos[todoIndex], ...req.body }; // 既存のTODOとリクエストボディの内容をマージして更新
    writeData(data); // データをファイルに書き込む
    res.json(data.todos[todoIndex]); // 更新されたTODOを返す
  } else {
    // TODOが見つからなかった場合
    res.status(404).json({ message: 'Todo not found' }); // ステータス404 (Not Found) を返す
  }
});

// [DELETE] /api/todos/:id - 指定されたIDのTODOを削除
app.delete('/api/todos/:id', (req, res) => {
  const data = readData();
  const todoId = parseInt(req.params.id, 10); // URLからIDを取得し、数値に変換
  const newData = data.todos.filter(t => t.id !== todoId); // 指定されたID以外のTODOで新しい配列を作成

  if (newData.length !== data.todos.length) {
    // TODOが削除された場合
    writeData({ todos: newData }); // 新しいデータでファイルを書き込む
    res.status(204).send(); // ステータス204 (No Content) を返す
  } else {
    // TODOが見つからなかった場合
    res.status(404).json({ message: 'Todo not found' }); // ステータス404 (Not Found) を返す
  }
});

// サーバーを起動
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});