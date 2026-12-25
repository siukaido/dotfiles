# chat-bubbles

Claude Code のターミナルの会話を、チャットアプリのような吹き出し表示にする mod。

- 自分の発言: 左寄せの黄緑の吹き出し
  - Claude の返事が届き始めたら、右に「既読」が付く
  - 起動や mod の読み直しより前の発言は、いつも「既読」になる
- Claude の発言: 左寄せ。返事の頭に「Claude」と出し、白い枠の吹き出しで囲む（Markdown はそのまま）
- ツールの呼び出し: 中央の細い帯（Edit・Write などの差分はいつもの表示のまま）
- `/chat-bubbles` でオン・オフを切り替える（切り替えは次のセッションにも残る）
- 読み込みは `settings.json` の `CLAUDE_CODE_PLUGIN_DIRS`（`~/.claude/mods/chat-bubbles` は `install.sh` が張る symlink）
- 外すときは、`CLAUDE_CODE_PLUGIN_DIRS` から外して symlink を消す
