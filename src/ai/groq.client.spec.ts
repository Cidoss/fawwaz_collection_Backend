import { ServiceUnavailableException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AI_NOT_CONFIGURED_MESSAGE,
  AI_UNAVAILABLE_MESSAGE,
  GroqClient,
} from './groq.client.js';

describe('GroqClient', () => {
  const client = new GroqClient();
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    process.env.GROQ_API_KEY = 'gsk_kunci_tes';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
    delete process.env.GROQ_API_KEY;
  });

  it('balasan sukses diambil isi pesannya', async () => {
    // Arrange
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({ choices: [{ message: { content: '{"items":[]}' } }] }),
      ),
    );

    // Act
    const content = await client.completeJson('sistem', 'pengguna');

    // Assert
    expect(content).toBe('{"items":[]}');
    const [, init] = fetchMock.mock.calls[0];
    const headers = (init?.headers ?? {}) as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer gsk_kunci_tes');
  });

  it('API key kosong: 503 "belum diaktifkan" tanpa memanggil Groq', async () => {
    delete process.env.GROQ_API_KEY;

    await expect(client.completeJson('s', 'u')).rejects.toThrow(
      AI_NOT_CONFIGURED_MESSAGE,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('API key ditolak (401): 503 dengan pesan umum, isi balasan Groq gak bocor', async () => {
    fetchMock.mockResolvedValue(
      new Response('{"error":{"message":"Invalid API Key gsk_kunci_tes"}}', {
        status: 401,
      }),
    );

    const error = await client.completeJson('s', 'u').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ServiceUnavailableException);
    expect((error as Error).message).toBe(AI_UNAVAILABLE_MESSAGE);
    expect((error as Error).message).not.toContain('gsk_');
  });

  it('jaringan putus atau timeout: 503, aplikasi gak crash', async () => {
    fetchMock.mockRejectedValue(new DOMException('timeout', 'TimeoutError'));

    await expect(client.completeJson('s', 'u')).rejects.toThrow(
      AI_UNAVAILABLE_MESSAGE,
    );
  });

  it('balasan tanpa isi pesan jadi string kosong (nanti ditangani normalize)', async () => {
    fetchMock.mockResolvedValue(new Response('bukan json'));

    await expect(client.completeJson('s', 'u')).resolves.toBe('');
  });
});
