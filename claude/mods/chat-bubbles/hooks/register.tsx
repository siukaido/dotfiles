import type { Register } from 'claude-code'

/** 自分の吹き出しの色（黄緑） */
const USER_BUBBLE = '#9be070'
/** Claude の吹き出しの枠の色（白） */
const CLAUDE_BUBBLE = '#ffffff'
/** ツールの帯の色（くすんだ青） */
const TOOL_BAND = '#9db5d8'
/** 差分を見たいツールは帯にせず、いつもの表示のままにする */
const KEEP_AS_IS_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])
/** 表示のオン・オフを覚えておく $.store のキー */
const ENABLED_KEY = 'enabled'

/**
 * ツールの呼び出しを帯に出す 1 行の要約を作る
 */
function summarize(tool: string, input: unknown): string {
  const record = (input ?? {}) as Record<string, unknown>
  const detail = record.description ?? record.command ?? record.file_path ?? record.pattern ?? record.prompt ?? ''
  const text = String(detail).replace(/\s+/g, ' ')
  return text === '' ? tool : `${tool}: ${text.length > 60 ? `${text.slice(0, 60)}…` : text}`
}

/**
 * 会話をチャットの吹き出し表示にする mod。
 * - 自分の発言は左寄せの黄緑の吹き出し（右に「既読」。右寄せは読みにくいので左に寄せた）
 * - Claude の発言は左寄せで、返事の頭に名前を出し、白い枠の吹き出しで囲む（Markdown はそのまま）
 * - ツールの呼び出しは中央の細い帯（編集系は差分を見るため、いつもの表示のまま）
 * /chat-bubbles で切り替える。外すときは settings.json の CLAUDE_CODE_PLUGIN_DIRS から外す
 */
export const register: Register = on => {
  let isEnabled = true

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'chat-bubbles', description: '吹き出し表示を切り替える' })
    isEnabled = (await $.store.get(ENABLED_KEY)) !== false
    return next(e)
  })

  on('command.run', { command: 'chat-bubbles' }, async $ => {
    isEnabled = !isEnabled
    await $.store.set(ENABLED_KEY, isEnabled)
    $.ui.invalidate('ui.render')
    return { text: isEnabled ? '吹き出し表示をオンにしました' : '吹き出し表示をオフにしました' }
  })

  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    const kind = e.props.origin.kind
    if (!isEnabled || e.surface !== 'terminal' || (kind !== 'composer' && kind !== 'bridge')) {
      return next(e)
    }
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box width="100%" justifyContent="flex-start" alignItems="flex-end" gap={1} marginY={1}>
        <Box backgroundColor={USER_BUBBLE} paddingX={1}>
          <Text color="#000000">{e.props.text}</Text>
        </Box>
        <Text dimColor>既読</Text>
      </Box>
    )
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if (!isEnabled || e.surface !== 'terminal') {
      return next(e)
    }
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" marginTop={e.props.isFirstOfReply ? 1 : 0}>
        {e.props.isFirstOfReply && <Text bold>Claude</Text>}
        <Box borderStyle="round" borderColor={CLAUDE_BUBBLE} paddingX={1}>
          {await next(e)}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const { tool, isExpanded, isErrored, isInterrupted, input } = e.props
    if (
      !isEnabled ||
      e.surface !== 'terminal' ||
      isExpanded ||
      isErrored ||
      isInterrupted ||
      KEEP_AS_IS_TOOLS.has(tool)
    ) {
      return next(e)
    }
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box width="100%" justifyContent="center">
        <Text color={TOOL_BAND} dimColor={e.props.isRunning}>
          ── {summarize(tool, input)} ──
        </Text>
      </Box>
    )
  })

  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    if (!isEnabled || e.surface !== 'terminal' || e.props.isExpanded) {
      return next(e)
    }
    // エンジンの行を包む Box には幅を付けられないので、真ん中寄せだけにする
    const { Box } = $.ui.resolve(e)
    return <Box justifyContent="center">{await next(e)}</Box>
  })
}
