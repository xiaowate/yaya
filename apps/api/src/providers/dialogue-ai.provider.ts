import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  DialogueAiProvider,
  DialogueGenerationRequest,
  DialogueGenerationResult,
} from './provider.types';

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

@Injectable()
export class MockDialogueAiProvider implements DialogueAiProvider {
  async generate(
    request: DialogueGenerationRequest,
  ): Promise<DialogueGenerationResult> {
    const trimmed = request.userMessage.trim();

    if (!trimmed) {
      return {
        reply: 'Try one short sentence, for example: I would like a coffee.',
        correction: '中文纠错：先说完整主谓结构，例如 "I am ..."。',
      };
    }

    if (trimmed.includes('i ') || trimmed.startsWith('i')) {
      return {
        reply: `Great try. A more natural way is: "${this.polishSentence(trimmed)}". Keep going!`,
        correction: '中文纠错：英语中的 "I" 需要大写，句首建议补全主语与动词。',
      };
    }

    if (!/[.?!]$/.test(trimmed)) {
      return {
        reply: `Nice sentence. You can also say: "${this.polishSentence(trimmed)}".`,
        correction: '中文纠错：句末可以补上标点，让语气更自然。',
      };
    }

    return {
      reply: `Good expression. In ${request.scenario}, this sounds natural: "${this.polishSentence(trimmed)}".`,
      correction: '中文纠错：表达清晰，下一句可以尝试加入时间或地点信息。',
    };
  }

  private polishSentence(content: string) {
    const sentence = content.replace(/\s+/g, ' ').trim();
    const capitalized = sentence.charAt(0).toUpperCase() + sentence.slice(1);
    return /[.?!]$/.test(capitalized) ? capitalized : `${capitalized}.`;
  }
}

@Injectable()
export class RealDialogueAiProvider implements DialogueAiProvider {
  private readonly logger = new Logger(RealDialogueAiProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async generate(
    request: DialogueGenerationRequest,
  ): Promise<DialogueGenerationResult> {
    const vendor = (
      this.configService.get<string>('LLM_VENDOR') ?? 'deepseek'
    ).toLowerCase();

    if (vendor === 'deepseek') {
      return this.generateWithDeepSeek(request);
    }

    if (vendor === 'openai_compatible') {
      return this.generateWithOpenAiCompatible(request);
    }

    throw new ServiceUnavailableException(`不支持的 LLM 供应商: ${vendor}`);
  }

  private async generateWithDeepSeek(request: DialogueGenerationRequest) {
    const apiUrl =
      this.configService.get<string>('LLM_DEEPSEEK_API_URL') ??
      'https://api.deepseek.com/chat/completions';
    const apiKey =
      this.configService.get<string>('LLM_DEEPSEEK_API_KEY') ??
      this.configService.get<string>('LLM_API_KEY');
    const model =
      this.configService.get<string>('LLM_DEEPSEEK_MODEL') ?? 'deepseek-chat';

    return this.callChatCompletion(request, {
      apiUrl,
      apiKey,
      model,
      useJsonResponseFormat: true,
    });
  }

  private async generateWithOpenAiCompatible(
    request: DialogueGenerationRequest,
  ) {
    const apiUrl = this.configService.get<string>('LLM_API_URL');
    const apiKey = this.configService.get<string>('LLM_API_KEY');
    const model = this.configService.get<string>('LLM_MODEL') ?? 'gpt-4o-mini';

    return this.callChatCompletion(request, {
      apiUrl,
      apiKey,
      model,
      useJsonResponseFormat: false,
    });
  }

  private async callChatCompletion(
    request: DialogueGenerationRequest,
    options: {
      apiUrl?: string;
      apiKey?: string;
      model: string;
      useJsonResponseFormat: boolean;
    },
  ) {
    const timeoutMs = Number(
      this.configService.get<string>('LLM_TIMEOUT_MS') ?? '10000',
    );

    if (!options.apiUrl || !options.apiKey) {
      throw new ServiceUnavailableException('AI 对话配置缺失');
    }

    const systemPrompt =
      '你是英语口语教练。请返回 JSON：{"reply":"英文回复，1-3句","correction":"中文纠错，1句"}。不要输出 JSON 之外的文本。';

    const userPrompt = `场景：${request.scenario}\n用户句子：${request.userMessage}`;

    try {
      const requestBody: Record<string, unknown> = {
        model: options.model,
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      };

      if (options.useJsonResponseFormat) {
        requestBody.response_format = { type: 'json_object' };
      }

      const response = await fetch(options.apiUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${options.apiKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new ServiceUnavailableException(
          `AI 对话请求失败: ${response.status}`,
        );
      }

      const payload = (await response.json()) as ChatCompletionResponse;
      const content = payload.choices?.[0]?.message?.content;
      if (!content) {
        throw new ServiceUnavailableException('AI 对话返回内容为空');
      }

      const parsed = this.parseJsonContent(content);

      if (!parsed.reply || !parsed.correction) {
        throw new ServiceUnavailableException('AI 对话返回格式无效');
      }

      return parsed;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      this.logger.warn(`AI 对话网络异常: ${(error as Error).message}`);
      throw new ServiceUnavailableException('AI 对话服务暂不可用');
    }
  }

  private parseJsonContent(content: string): DialogueGenerationResult {
    const trimmed = content.trim();

    try {
      const parsed = JSON.parse(trimmed) as Partial<DialogueGenerationResult>;
      return {
        reply: parsed.reply ?? '',
        correction: parsed.correction ?? '',
      };
    } catch {
      const matched = trimmed.match(/\{[\s\S]*\}/);
      if (!matched) {
        return {
          reply: '',
          correction: '',
        };
      }

      try {
        const parsed = JSON.parse(
          matched[0],
        ) as Partial<DialogueGenerationResult>;
        return {
          reply: parsed.reply ?? '',
          correction: parsed.correction ?? '',
        };
      } catch {
        return {
          reply: '',
          correction: '',
        };
      }
    }
  }
}
