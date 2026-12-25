# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

コーディング規約・テスト指針・コミット/PR・セキュリティ・作業手順は AGENTS.md に従う。ここには AGENTS.md にない情報と、現状との差分だけを書く。
また、出力の際には、レポートを作成と公開はしないでほしい。

@AGENTS.md

## 作業姿勢(`.cursor/rules/agent_rules.mdc` より)

- 実装の主導権はユーザーにある。メンターの役割に徹し、ユーザーが許可するまでコード生成・ファイル操作をしない。
- コードの説明では、処理の役割と状態の変化を説明する。
- 回答は簡潔に「今がどうなっているのか、何がダメで、何をするべきなのか」をまとめる。

## AGENTS.md にないコマンド

```bash
# テストを1件だけ実行
uv run pytest tests/terminal_robot/test_main.py::test_transition_function -v

# API(http://127.0.0.1:8000)
uv run uvicorn mirocore.api:app --app-dir src --reload

# フロントエンド(frontend/ で実行)
npm install
npm run dev
npm run build   # vue-tsc の型チェック + vite build。CIでも実行される
```

フロントエンドにテストとリンターはない。変更後の検証は `npm run build` で行う。

## アーキテクチャ

同じ記憶処理(`src/mirocore/terminal_robot/`)を、CLI と Web の2つの入口が使う。

```
CLI: terminal_robot/__main__.py → options.py ─┐
                                              ├→ reply.py / search.py / normalized.py → write_read.py → JSON
Web: frontend (Vue) → api.ts → api.py ────────┘
```

- `api.py` は `options.py` と状態機械を通らず、下位の関数を直接呼ぶ。会話の分岐(削除 → 検索 → 記憶 → 挨拶)は `options.py` の `on_thinking()` にしかなく、Web ではユーザーが選んだモードごとに別エンドポイントを呼ぶ。片方の振る舞いを変えたら、もう片方への影響を確認する。
- LLM は未接続。応答は `normalized.py` の `_REPLY_KEYWORDS_INDEX` によるキーワード一致、記憶候補は `propose_memory()` による一人称の語の有無で決まる。
- DB も未使用。`docker-compose.yml` に PostgreSQL があるが、記憶は JSON ファイルに保存する。`mirocore` CLI(`main.py`)は挨拶を表示するだけで、`docker compose up` でも API は起動しない。

### 記憶の保存(`write_read.py`)

- 保存先は `<MEMORY_INDEX_DIR>/<user>/<user>_memories.local.json`。未設定なら `~/.mirocore/memory_index`、設定する場合は絶対パスのみ。
- `write_user_local_json()` は既存の記憶に**追加・結合**する。記憶を減らすときは、一覧を丸ごと置き換える `specific_delete_user_local_json()` を使う。
- `local_memory_path()` のユーザー名検証がパストラバーサルを防いでいる。パスは必ずこの関数で作る。
- 保存に触れるテストは `monkeypatch.setenv("MEMORY_INDEX_DIR", str(tmp_path))` で隔離する。忘れると実際のホーム配下に書き込む。

### 検索と削除

コマンドの語尾を正規表現で外して対象を取り出し(`extract_query()` / `extract_delete_target()`)、空白で分割して正規化し、全語を含む記憶を探す(AND検索)。`normalize()` は空白も消すため、必ず分割した後に適用する。削除候補が複数あるとき、CLI は番号で選ばせ、API は削除せずに候補を返す。

### フロントエンドの状態機械

`composables/transition.ts` の遷移表は Python の `state.py` と同じ考え方だが、状態とイベントは別々に定義されている。

- 画面は `useBotStatus()` の `dispatch(event)` で起きたことを伝えるだけにし、次の状態は遷移表が決める。未定義の組み合わせは警告のみで無視される。
- `status` はモジュール単位の共有状態で、画面をまたいで残る。`speaking` / `error` から `idle` へ戻すタイマーも `useBotStatus.ts` が持つ。
- 状態を追加するときは `expressive/types.ts`、`transition.ts`、`Expressive.vue` の描画テーブルを揃えて更新する。
- `Index.vue` の `submissionId` と `Output.vue` の `requestId` は、古いリクエストの結果を捨てるためのガード。`await` の後、画面や状態を更新する前に確認する。
- `api.ts` は応答の形を実行時に検証する。`api.py` の戻り値を変えたら必ず合わせる。

API の URL は `api.ts` に、ユーザー名 `"takato"` は `Index.vue` と `Output.vue` に直書きされている。

### 環境変数

`api.py` は起動時に `.env` を読む。`CORS_ALLOW_ORIGINS` / `CORS_ALLOW_METHODS` / `CORS_ALLOW_HEADERS`(カンマ区切り)が未設定だと、ブラウザからの呼び出しは拒否される。CLI は `.env` を読まないため、`.env` だけに `MEMORY_INDEX_DIR` を書くと CLI と API の保存先がずれる。

## 参考資料

- `REFACTORING_RECOMMENDATIONS.md`: 記憶処理の改善候補。2026-11-12 時点の内容で、AND検索など対応済みの項目を含むため、現在のコードと照合して使う。
- `.superdesign/design-system.md`: UI のデザイン方針。
- AGENTS.md の `docs/` は現在存在しない。Core CLI の接続URL出力もコメントアウト済み。
