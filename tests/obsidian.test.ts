import { test } from 'node:test'
import assert from 'node:assert/strict'
import { noteUrl, obsidianPaths, openCommand, samePath } from '../src/obsidian.ts'

test('노트 주소는 볼트 이름과 볼트 안 상대 경로(.md 제외)로 만든다', () => {
  const root = String.raw`C:\work\obsidian\test`
  assert.equal(noteUrl(root, String.raw`C:\work\obsidian\test\Projects\plan.md`), 'obsidian://open?vault=test&file=Projects%2Fplan')
  assert.equal(noteUrl(root + '\\', String.raw`C:\work\obsidian\test\welcome.md`), 'obsidian://open?vault=test&file=welcome')
})

test('macOS 볼트 경로로도 노트 주소를 만든다', () => {
  assert.equal(noteUrl('/Users/me/Notes', '/Users/me/Notes/Projects/my plan.md'), 'obsidian://open?vault=Notes&file=Projects%2Fmy%20plan')
})

test('설치 위치와 설정 파일은 OS 별 기본 위치를 쓴다', () => {
  assert.deepEqual(obsidianPaths('darwin', '/Users/me'), {
    apps: ['/Applications/Obsidian.app', '/Users/me/Applications/Obsidian.app'],
    config: '/Users/me/Library/Application Support/obsidian/obsidian.json',
  })
  assert.deepEqual(obsidianPaths('win32', String.raw`C:\Users\me`), {
    apps: [String.raw`C:\Users\me\AppData\Local\Programs\Obsidian\Obsidian.exe`],
    config: String.raw`C:\Users\me\AppData\Roaming\obsidian\obsidian.json`,
  })
})

test('주소 열기 명령은 OS 별로 다르다', () => {
  assert.deepEqual(openCommand('darwin', 'obsidian://open'), ['/usr/bin/open', ['obsidian://open']])
  assert.deepEqual(openCommand('win32', 'obsidian://open'), ['rundll32.exe', ['url.dll,FileProtocolHandler', 'obsidian://open']])
})

test('볼트 경로는 대소문자와 NFC/NFD 차이를 무시하고 비교한다', () => {
  assert.ok(samePath('/Users/me/노트'.normalize('NFD'), '/users/me/노트'.normalize('NFC')))
  assert.ok(!samePath('/Users/me/a', '/Users/me/b'))
})
