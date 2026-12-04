import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import type { NextApiRequest, NextApiResponse } from 'next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const createMockRes = () => {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown = null;
  const stream = new PassThrough();
  const chunks: Buffer[] = [];
  stream.on('data', (chunk: Buffer) => chunks.push(chunk));

  const res = Object.assign(stream, {
    headersSent: false,
    setHeader(key: string, value: string | string[]) {
      headers[key.toLowerCase()] = Array.isArray(value) ? value.join(', ') : value;
      return res;
    },
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(data: unknown) {
      body = data;
      res.headersSent = true;
      res.end();
      return res;
    },
    send(data: unknown) {
      body = data;
      res.headersSent = true;
      res.end();
      return res;
    },
    redirect(code: number, url: string) {
      statusCode = code;
      headers.location = url;
      res.headersSent = true;
      res.end();
      return res;
    },
  });

  return {
    res: res as unknown as NextApiResponse,
    headers,
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
    getStreamText() {
      return Buffer.concat(chunks).toString('utf-8');
    },
  };
};

describe('/api/local-file/t/[token]/[[...path]] CSP sandbox', () => {
  const origSecret = process.env.NEXTAUTH_SECRET;
  let tmpRoot = '';
  let tmpReal = '';

  beforeEach(async () => {
    vi.resetModules();
    const g = globalThis as Record<string, unknown>;
    delete g.__pmuxAuthRuntime;
    process.env.NEXTAUTH_SECRET = 'test-local-file-serve-secret-32-bytes!!';
    tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'muxbay-local-file-serve-'));
    tmpReal = await fs.realpath(tmpRoot);
  });

  afterEach(async () => {
    process.env.NEXTAUTH_SECRET = origSecret;
    const g = globalThis as Record<string, unknown>;
    delete g.__pmuxAuthRuntime;
    if (tmpRoot) {
      await fs.rm(tmpRoot, { recursive: true, force: true });
      tmpRoot = '';
      tmpReal = '';
    }
  });

  const makeReq = (token: string, targetPath: string, accept = 'text/html') => {
    const segments = targetPath.split(path.sep).filter(Boolean);
    return {
      method: 'GET',
      url: `/api/local-file/t/${token}/${segments.map(encodeURIComponent).join('/')}`,
      headers: { accept },
      query: { token, path: segments },
    } as unknown as NextApiRequest;
  };

  it('sets CSP sandbox on HTML, SVG, rendered Markdown, and directory listings, but not on PDFs', async () => {
    const htmlPath = path.join(tmpReal, 'evil.html');
    const svgPath = path.join(tmpReal, 'evil.svg');
    const mdPath = path.join(tmpReal, 'doc.md');
    const pdfPath = path.join(tmpReal, 'spec.pdf');

    await fs.writeFile(htmlPath, '<script>alert(1)</script>', 'utf-8');
    await fs.writeFile(svgPath, '<svg xmlns="http://www.w3.org/2000/svg"></svg>', 'utf-8');
    await fs.writeFile(mdPath, '# Hello', 'utf-8');
    await fs.writeFile(pdfPath, '%PDF-1.4\n', 'utf-8');

    const { signLocalFileToken } = await import('@/lib/local-file');
    const { default: handler } = await import('@/pages/api/local-file/t/[token]/[[...path]]');

    const token = signLocalFileToken(tmpReal, 3600, '0123456789abcdef0123456789abcdef');

    const htmlRes = createMockRes();
    await handler(makeReq(token, htmlPath), htmlRes.res);
    expect(htmlRes.statusCode).toBe(200);
    expect(htmlRes.headers['content-security-policy']).toBe(
      'sandbox allow-scripts allow-forms allow-popups allow-modals',
    );
    expect(htmlRes.getStreamText()).toContain('<script>alert(1)</script>');

    const svgRes = createMockRes();
    await handler(makeReq(token, svgPath), svgRes.res);
    expect(svgRes.statusCode).toBe(200);
    expect(svgRes.headers['content-security-policy']).toBe(
      'sandbox allow-scripts allow-forms allow-popups allow-modals',
    );

    const mdRes = createMockRes();
    await handler(makeReq(token, mdPath, 'text/html'), mdRes.res);
    expect(mdRes.statusCode).toBe(200);
    expect(mdRes.headers['content-security-policy']).toBe(
      'sandbox allow-scripts allow-forms allow-popups allow-modals',
    );
    expect(String(mdRes.body)).toContain('0123456789abcdef0123456789abcdef');

    const dirRes = createMockRes();
    await handler(makeReq(token, tmpReal), dirRes.res);
    expect(dirRes.statusCode).toBe(200);
    expect(dirRes.headers['content-security-policy']).toBe(
      'sandbox allow-scripts allow-forms allow-popups allow-modals',
    );

    const pdfRes = createMockRes();
    await handler(makeReq(token, pdfPath), pdfRes.res);
    expect(pdfRes.statusCode).toBe(200);
    expect(pdfRes.headers['content-type']).toBe('application/pdf');
    expect(pdfRes.headers['content-security-policy']).toBeUndefined();
  });
});
