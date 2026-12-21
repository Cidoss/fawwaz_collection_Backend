import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-20b';

export const AI_UNAVAILABLE_MESSAGE =
  'Layanan AI sedang tidak tersedia. Silakan coba lagi beberapa saat lagi.';
export const AI_NOT_CONFIGURED_MESSAGE =
  'Fitur AI belum diaktifkan di server. Hubungi pengelola toko.';


@Injectable()
export class GroqClient {
  private readonly logger = new Logger(GroqClient.name);

  async completeJson(
    systemPrompt: string,
    userPrompt: string,
  ): Promise<string> {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      this.logger.warn('GROQ_API_KEY kosong, permintaan AI ditolak');
      throw new ServiceUnavailableException(AI_NOT_CONFIGURED_MESSAGE);
    }

        const model = process.env.GROQ_MODEL || DEFAULT_MODEL;
    let response: Response;
    try {
      response = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_completion_tokens: 2000,
          response_format: { type: 'json_object' },
          ...(model.startsWith('openai/gpt-oss')
            ? { reasoning_effort: 'low', include_reasoning: false }
            : {}),
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),

        signal: AbortSignal.timeout(
          Number(process.env.GROQ_TIMEOUT_MS || 20000),
        ),
      });
    } catch (error) {
      this.logger.warn(`Groq gak bisa dihubungi: ${(error as Error).name}`);
      throw new ServiceUnavailableException(AI_UNAVAILABLE_MESSAGE);
    }

    if (!response.ok) {
      // 401 = key salah, 429 = kuota habis. isi balasan gak diterusin ke client
      this.logger.warn(`Groq membalas status ${response.status}`);
      throw new ServiceUnavailableException(AI_UNAVAILABLE_MESSAGE);
    }

    const body = (await response.json().catch(() => null)) as {
      choices?: { message?: { content?: unknown } }[];
    } | null;
    const content = body?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content : '';
  }
}
