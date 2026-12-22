// Obsidian 열기 주소와 OS 별 규칙. 입출력이 없어서 node --test 로 검증한다.
import { posix, win32 } from 'node:path'

// Obsidian 기본 설치 위치(하나라도 있으면 설치된 것)와 설정 파일. 다른 위치에 설치했다면 여기만 고친다.
// Orca 워커에는 LOCALAPPDATA 가 없을 수 있어서 홈 폴더에서 직접 만든다.
export function obsidianPaths(platform: string, home: string): { apps: string[]; config: string } {
  if (platform === 'darwin') {
    return {
      apps: ['/Applications/Obsidian.app', posix.join(home, 'Applications', 'Obsidian.app')],
      config: posix.join(home, 'Library', 'Application Support', 'obsidian', 'obsidian.json'),
    }
  }
  return {
    apps: [win32.join(home, 'AppData', 'Local', 'Programs', 'Obsidian', 'Obsidian.exe')],
    config: win32.join(home, 'AppData', 'Roaming', 'obsidian', 'obsidian.json'),
  }
}

// obsidian:// 주소를 기본 앱으로 여는 명령
export function openCommand(platform: string, url: string): [string, string[]] {
  if (platform === 'darwin') return ['/usr/bin/open', [url]]
  return ['rundll32.exe', ['url.dll,FileProtocolHandler', url]]
}

// 볼트 경로 비교: 대소문자와 한글 자모 조합(NFC/NFD) 차이를 무시한다 (macOS 는 둘이 섞여 나올 수 있다)
export function samePath(a: string, b: string): boolean {
  return a.normalize('NFC').toLowerCase() === b.normalize('NFC').toLowerCase()
}

// Obsidian 은 path= 에 볼트 폴더만 받는다. 노트는 볼트 이름 + 볼트 안 상대 경로(file=)로 연다.

export function noteUrl(vaultRoot: string, notePath: string): string {
  const root = vaultRoot.replace(/[\\/]+$/, '')
  const name = root.split(/[\\/]/).pop() ?? ''
  const rel = notePath
    .slice(root.length + 1)
    .replace(/\\/g, '/')
    .replace(/\.md$/i, '')
  return `obsidian://open?vault=${encodeURIComponent(name)}&file=${encodeURIComponent(rel)}`
}
