import { describe, expect, it } from 'vitest';
import {
  buildEditorUrl,
  isSafeEditorTarget,
  isValidEditorUrlTemplate,
} from '@/lib/editor-url';

describe('editor-url', () => {
  it('allows safe editor and HTTP(S) schemes while blocking dangerous schemes and control chars', () => {
    expect(isSafeEditorTarget('vscode://file/tmp/project/?windowId=_blank')).toBe(true);
    expect(isSafeEditorTarget('cursor://file/tmp/project/?windowId=_blank')).toBe(true);
    expect(isSafeEditorTarget('jetbrains://idea/navigate/reference?project=demo')).toBe(true);
    expect(isSafeEditorTarget('https://code.example.com/?folder=%2Ftmp')).toBe(true);

    expect(isSafeEditorTarget('javascript:alert(1)')).toBe(false);
    expect(isSafeEditorTarget('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeEditorTarget('file:///etc/passwd')).toBe(false);
    expect(isSafeEditorTarget('ms-msdt:id')).toBe(false);
    expect(isSafeEditorTarget('smb://attacker/share')).toBe(false);
    expect(isSafeEditorTarget('vscode://file/tmp\n/bad')).toBe(false);
    expect(isSafeEditorTarget('https://')).toBe(false);
  });

  it('encodes folder segments in IDE URLs and rejects unsafe code-server base URLs', () => {
    expect(buildEditorUrl('vscode', '', '/tmp/my repo?x=1#y')).toBe(
      'vscode://file/tmp/my%20repo%3Fx%3D1%23y/?windowId=_blank',
    );
    expect(buildEditorUrl('zed', '', '/tmp/my repo?x=1#y')).toBe(
      'zed://file/tmp/my%20repo%3Fx%3D1%23y',
    );
    expect(buildEditorUrl('code-server', 'https://ide.local', '/tmp/app')).toBe(
      'https://ide.local?folder=%2Ftmp%2Fapp',
    );
    expect(buildEditorUrl('code-server', 'javascript:alert(1)', '/tmp/app')).toBeNull();
  });

  it('validates editor URL templates safely', () => {
    expect(isValidEditorUrlTemplate('')).toBe(true);
    expect(isValidEditorUrlTemplate('https://code.local:8443')).toBe(true);
    expect(isValidEditorUrlTemplate('jetbrains://idea/open?path={folderEncoded}')).toBe(true);
    expect(isValidEditorUrlTemplate('javascript:alert({folder})')).toBe(false);
    expect(isValidEditorUrlTemplate('file://{folder}')).toBe(false);
    expect(isValidEditorUrlTemplate('https://code.local\r\n/evil')).toBe(false);
  });
});
