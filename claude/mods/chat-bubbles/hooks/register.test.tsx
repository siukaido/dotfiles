import { expect, test } from 'claude-code/testing'

/** 画面に出す自分の発言 */
const message = (requestId: string) =>
  ({
    plugin: 'chat-bubbles',
    component: 'UserMessage',
    surface: 'terminal',
    requestId,
    props: { text: 'こんにちは', origin: { kind: 'composer' }, isExpanded: false },
  }) as const

test('返事が届き始めるまで既読を付けない', async ($, on) => {
  on('prompt.submit', (_, e) => ({ text: e.text }) as never)
  on('turn.step', async function* (_, e) {
    yield { kind: 'text', index: 0, text: 'はい' } as never
    return { turnId: e.turnId, index: e.index, answer: 'はい', toolUses: [] } as never
  })

  // 前に送った同じ本文の発言は、既読のまま変わらない
  const old = await $.ui.mount(message('m0') as never)
  await $.prompt.submit({ text: 'こんにちは', wait: false, origin: { kind: 'composer' } } as never)
  expect((await old.find({ type: 'Text', text: /既読/ }))?.text).toBe('既読')
  await old.unmount()

  const before = await $.ui.mount(message('m1') as never)
  expect(await before.find({ type: 'Text', text: /既読/ })).toBeUndefined()
  await before.unmount()

  const step = $.turn.step({ turnId: 't1', index: 0, model: 'opus', messageCount: 1 } as never)
  for await (const _ of step as unknown as AsyncIterable<unknown>) {
    // 最後まで受け取る
  }
  const after = await $.ui.mount(message('m1') as never)
  expect((await after.find({ type: 'Text', text: /既読/ }))?.text).toBe('既読')
  await after.unmount()
})

test('記録に無い前の発言は既読にする', async $ => {
  const ui = await $.ui.mount(message('old') as never)
  expect((await ui.find({ type: 'Text', text: /既読/ }))?.text).toBe('既読')
  await ui.unmount()
})
