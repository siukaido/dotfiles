#!/bin/bash

# relink target-file source-file
relink() {
    if [[ -h "$1" ]]; then
        echo "Relinking $1"
        # Symbolic link? Then recreate.
        rm "$1"
        ln -sn "$2" "$1"
    elif [[ ! -e "$1" ]]; then
        echo "Linking $1 to $2"
        ln -sn "$2" "$1"
    else
        echo "$1 exists as a real file, skipping."
    fi
}

# Codex の共通設定を、端末固有設定から分離して初期配置する。
install_codex_config() {
    if [[ -h "$1" ]]; then
        local temporary_config
        temporary_config=$(mktemp "${1}.tmp.XXXXXX")
        echo "$1 is a symbolic link, replacing it with a local configuration."
        cp "$1" "$temporary_config"
        rm "$1"
        mv "$temporary_config" "$1"
    elif [[ ! -e "$1" ]]; then
        echo "Installing $1 from $2"
        cp "$2" "$1"
    else
        echo "$1 already exists, keeping the local configuration."
    fi
}

DIR=$( cd "$( dirname "$0" )" && pwd )

relink ~/.bash_profile $DIR/bash_profile
relink ~/.bashrc       $DIR/bashrc
relink ~/.bash_aliases $DIR/bash_aliases
relink ~/.zprofile     $DIR/zprofile
relink ~/.zshrc        $DIR/zshrc
relink ~/.dir_colors   $DIR/dir_colors
relink ~/.gitconfig    $DIR/gitconfig
relink ~/.inputrc      $DIR/inputrc
relink ~/.screenrc     $DIR/screenrc
relink ~/.tmux.conf    $DIR/tmux.conf
relink ~/.emacs.d      $DIR/emacs.d
mkdir -p ~/.codex
relink ~/.codex/AGENTS.md $DIR/CLAUDE.md # codexもclaudeと同等の設定を使うため
install_codex_config ~/.codex/config.toml $DIR/codex/config.toml
# コミットの前に、公開したくない単語が入っていないかを確かめる（githooks/pre-commit。単語の一覧は ~/.config/dotfiles/forbidden-words）
git -C "$DIR" config core.hooksPath githooks
mkdir -p ~/.claude
relink ~/.claude/CLAUDE.md $DIR/CLAUDE.md
relink ~/.claude/settings.json $DIR/claude/settings.json
relink ~/.claude/statusline-command.sh $DIR/claude/statusline-command.sh
mkdir -p ~/.claude/hooks
relink ~/.claude/hooks/japanese-guard.py $DIR/claude/hooks/japanese-guard.py # 応答が英語になったら日本語で書き直させる（settings.json の hooks.Stop と PreToolUse）
relink ~/.claude/hooks/git-guard.py $DIR/claude/hooks/git-guard.py # ユーザーがやると決めた git / gh の操作を止める（settings.json の hooks.PreToolUse の Bash）
mkdir -p ~/.claude/mods
relink ~/.claude/mods/agent-row-metrics $DIR/claude/mods/agent-row-metrics # サブエージェントの行の表示（settings.json の CLAUDE_CODE_PLUGIN_DIRS で読み込む）
relink ~/.claude/mods/chat-bubbles $DIR/claude/mods/chat-bubbles # 会話の吹き出し表示（settings.json の CLAUDE_CODE_PLUGIN_DIRS で読み込む）
mkdir -p ~/.claude/skills
relink ~/.claude/skills/crlf-to-lf-converter $DIR/claude/skills/crlf-to-lf-converter
relink ~/.claude/skills/dependabot-pr-reviewer $DIR/claude/skills/dependabot-pr-reviewer
mkdir -p ~/.claude/agents
relink ~/.claude/agents/tester.md $DIR/claude/agents/tester.md
relink ~/.claude/agents/security-reviewer.md $DIR/claude/agents/security-reviewer.md
relink ~/.claude/agents/researcher.md $DIR/claude/agents/researcher.md
relink ~/.claude/agents/doc-writer.md $DIR/claude/agents/doc-writer.md
mkdir -p ~/.bundle
relink ~/.bundle/config $DIR/bundle/config
mkdir -p ~/.config
relink ~/.config/ghostty $DIR/ghostty
relink ~/.config/starship.toml $DIR/starship.toml

if [ "$(uname)" == "Darwin" ]; then
    # macOS 専用のシンボリックリンク（iCloud経由）
    relink ~/.bash_local "/Users/$(whoami)/Library/Mobile Documents/com~apple~CloudDocs/work/0.dotfiles/bash_local"
    relink ~/.aws "/Users/$(whoami)/Library/Mobile Documents/com~apple~CloudDocs/work/0.dotfiles/aws"
    relink ~/.ssh "/Users/$(whoami)/Library/Mobile Documents/com~apple~CloudDocs/work/0.dotfiles/ssh"

    # Homebrew
    echo ""
    if hash brew 2>/dev/null; then
        echo "UPDATE Homebrew"
        brew update
    else
        echo "INSTALL Homebrew"
        /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    fi
    echo "Exec brew bundle"
    brew bundle

    # anyenv（Brewfile でインストール済み）
    echo "Using anyenv"
    if [ ! -d ~/.anyenv ]; then
        anyenv init
        mkdir -p "$(anyenv root)/plugins"
        git clone https://github.com/znz/anyenv-update.git "$(anyenv root)/plugins/anyenv-update"

        anyenv install goenv
        anyenv install rbenv
        anyenv install nodenv
        anyenv install phpenv
        echo "anyenv の環境をインストールしました。シェルを再起動してください。"
    fi
fi
