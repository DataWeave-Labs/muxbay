import { describe, expect, it } from 'vitest';
import {
  extractLocalFileLabel,
  isSafeBrowserUrl,
  isSafeHttpUrl,
  isSafeLocalFileUrl,
  markdownUrlTransform,
  normalizeBrowserInput,
  proxyUrlToDisplayFileUrl,
  sanitizeRelativeRedirectPath,
} from '@/lib/url-safety';

describe('url-safety', () => {
  describe('isSafeHttpUrl & isSafeLocalFileUrl & isSafeBrowserUrl', () => {
    it('accepts http/https URLs and rejects unsafe schemes', () => {
      expect(isSafeHttpUrl('https://example.com/path')).toBe(true);
      expect(isSafeHttpUrl('http://localhost:8022')).toBe(true);
      expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
      expect(isSafeHttpUrl('file:///tmp/index.html')).toBe(false);
    });

    it('accepts safe local file:// URLs and blocks remote hosts or null bytes', () => {
      expect(isSafeLocalFileUrl('file:///Users/alice/report.html')).toBe(true);
      expect(isSafeLocalFileUrl('file://localhost/tmp/walkthrough.md#intro')).toBe(true);
      expect(isSafeLocalFileUrl('FILE:///tmp/a%20b.html')).toBe(true);

      expect(isSafeLocalFileUrl('file://evil.com/share/secret.html')).toBe(false);
      expect(isSafeLocalFileUrl('file:///tmp/bad%00.html')).toBe(false);
      expect(isSafeLocalFileUrl('file:///tmp/bad\0.html')).toBe(false);
      expect(isSafeLocalFileUrl('/tmp/plain-path.html')).toBe(false);
      expect(isSafeLocalFileUrl('https://example.com')).toBe(false);
    });

    it('validates both http(s) and local file URLs via isSafeBrowserUrl', () => {
      expect(isSafeBrowserUrl('https://muxbay.dev')).toBe(true);
      expect(isSafeBrowserUrl('file:///tmp/artifact.md')).toBe(true);
      expect(isSafeBrowserUrl('data:text/html,hi')).toBe(false);
    });
  });

  describe('normalizeBrowserInput', () => {
    it('normalizes web URLs, localhost, and IPs', () => {
      expect(normalizeBrowserInput('https://example.com/docs')).toBe('https://example.com/docs');
      expect(normalizeBrowserInput('example.com')).toBe('https://example.com');
      expect(normalizeBrowserInput('localhost:3000/app')).toBe('http://localhost:3000/app');
      expect(normalizeBrowserInput('127.0.0.1:8080')).toBe('http://127.0.0.1:8080');
    });

    it('normalizes file:// URLs, POSIX paths, ~ paths, and quoted paths', () => {
      expect(normalizeBrowserInput('file://localhost/tmp/test.html?a=1#sec')).toBe(
        'file:///tmp/test.html?a=1#sec',
      );
      expect(normalizeBrowserInput('/Users/foo/my report.html')).toBe(
        'file:///Users/foo/my%20report.html',
      );
      expect(normalizeBrowserInput('"/Users/foo/my report.html"')).toBe(
        'file:///Users/foo/my%20report.html',
      );
      expect(normalizeBrowserInput('\'~/Desktop/demo.html#top\'')).toBe(
        'file:///~/Desktop/demo.html#top',
      );
      expect(normalizeBrowserInput('~')).toBe('file:///~');
      expect(normalizeBrowserInput('/tmp/artifacts/')).toBe('file:///tmp/artifacts/');
    });

    it('rejects dangerous schemes and remote file hosts', () => {
      expect(normalizeBrowserInput('javascript:alert(1)')).toBe('');
      expect(normalizeBrowserInput('data:text/html,<script>1</script>')).toBe('');
      expect(normalizeBrowserInput('vbscript:msgbox')).toBe('');
      expect(normalizeBrowserInput('file://remote-host/share/file.html')).toBe('');
      expect(normalizeBrowserInput('')).toBe('');
    });
  });

  describe('proxyUrlToDisplayFileUrl & extractLocalFileLabel', () => {
    it('maps proxy URLs back to canonical file:// URLs and strips _r cache buster', () => {
      expect(
        proxyUrlToDisplayFileUrl('/api/local-file/t/payload.sig/Users/alice/my%20report.html?_r=4&v=1#top'),
      ).toBe('file:///Users/alice/my%20report.html?v=1#top');

      expect(
        proxyUrlToDisplayFileUrl('http://localhost:8022/api/local-file/t/payload.sig/tmp/dir/'),
      ).toBe('file:///tmp/dir/');

      expect(proxyUrlToDisplayFileUrl('https://example.com/foo')).toBeNull();
    });

    it('extracts decoded filename labels from file:// URLs', () => {
      expect(extractLocalFileLabel('file:///Users/alice/walkthrough%20v2.md')).toBe(
        'walkthrough v2.md',
      );
      expect(extractLocalFileLabel('file:///')).toBe('Local File');
    });
  });

  describe('markdownUrlTransform & sanitizeRelativeRedirectPath', () => {
    it('allows safe schemes and relative paths while blocking dangerous schemes', () => {
      expect(markdownUrlTransform('https://example.com')).toBe('https://example.com');
      expect(markdownUrlTransform('file:///tmp/walkthrough.md#step-1')).toBe(
        'file:///tmp/walkthrough.md#step-1',
      );
      expect(markdownUrlTransform('mailto:dev@example.com')).toBe('mailto:dev@example.com');
      expect(markdownUrlTransform('./diagram.png')).toBe('./diagram.png');
      expect(markdownUrlTransform('../notes.md')).toBe('../notes.md');
      expect(markdownUrlTransform('#overview')).toBe('#overview');

      expect(markdownUrlTransform('javascript:alert(1)')).toBe('');
      expect(markdownUrlTransform('data:text/html,hi')).toBe('');
      expect(markdownUrlTransform('file://attacker.local/share')).toBe('');
      expect(markdownUrlTransform('//evil.com/phish')).toBe('');
    });

    it('keeps sanitizeRelativeRedirectPath strict', () => {
      expect(sanitizeRelativeRedirectPath('/stats')).toBe('/stats');
      expect(sanitizeRelativeRedirectPath('/stats?tab=sessions#top')).toBe('/stats?tab=sessions#top');
      expect(sanitizeRelativeRedirectPath('//evil.com')).toBe('/');
      expect(sanitizeRelativeRedirectPath('/\t/evil.com')).toBe('/');
      expect(sanitizeRelativeRedirectPath('/\n/evil.com')).toBe('/');
      expect(sanitizeRelativeRedirectPath('/\r/evil.com')).toBe('/');
      expect(sanitizeRelativeRedirectPath('/ /evil.com')).toBe('/');
      expect(sanitizeRelativeRedirectPath('/\x00/evil.com')).toBe('/');
      expect(sanitizeRelativeRedirectPath('/\\evil.com')).toBe('/');
    });
  });
});
