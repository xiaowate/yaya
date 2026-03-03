import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import type {
  SpeechEvaluationProvider,
  SpeechEvaluationRequest,
  SpeechEvaluationResult,
} from './provider.types';

interface CustomSpeechApiResponse {
  overall?: number;
  fluency?: number;
  pronunciation?: number;
  completeness?: number;
  errors?: string[];
  score?: {
    overall?: number;
    fluency?: number;
    pronunciation?: number;
    completeness?: number;
  };
}

interface XfyunIseResponse {
  code?: number | string;
  desc?: string;
  data?: string;
  sid?: string;
}

@Injectable()
export class MockSpeechEvaluationProvider implements SpeechEvaluationProvider {
  async evaluate(
    request: SpeechEvaluationRequest,
  ): Promise<SpeechEvaluationResult> {
    const seed = this.computeSeed(`${request.audioUrl}_${request.sentenceId}`);
    const fluency = 60 + (seed % 31);
    const pronunciation = 58 + ((seed * 7) % 33);
    const completeness = 65 + ((seed * 11) % 28);
    const overall = Math.round((fluency + pronunciation + completeness) / 3);

    const errors: string[] = [];
    if (pronunciation < 75) {
      errors.push('元音发音不稳定（建议放慢语速并拉长重读音节）');
    }
    if (fluency < 72) {
      errors.push('停顿较多（建议先跟标准音频分块练习）');
    }
    if (completeness < 75) {
      errors.push('句尾吞音（注意句尾辅音闭口）');
    }

    return {
      overall,
      fluency,
      pronunciation,
      completeness,
      errors,
    };
  }

  private computeSeed(input: string) {
    return input
      .split('')
      .reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 1), 0);
  }
}

@Injectable()
export class RealSpeechEvaluationProvider implements SpeechEvaluationProvider {
  private readonly logger = new Logger(RealSpeechEvaluationProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async evaluate(
    request: SpeechEvaluationRequest,
  ): Promise<SpeechEvaluationResult> {
    const vendor = (
      this.configService.get<string>('SPEECH_VENDOR') ?? 'xfyun_ise_webapi'
    ).toLowerCase();

    if (vendor === 'xfyun_ise_webapi') {
      return this.evaluateByXfyunIseWebApi(request);
    }

    if (vendor === 'custom_json') {
      return this.evaluateByCustomJson(request);
    }

    throw new ServiceUnavailableException(`不支持的语音评测供应商: ${vendor}`);
  }

  private async evaluateByXfyunIseWebApi(
    request: SpeechEvaluationRequest,
  ): Promise<SpeechEvaluationResult> {
    const endpoint =
      this.configService.get<string>('SPEECH_XFYUN_API_URL') ??
      'https://api.xfyun.cn/v1/service/v1/ise';
    const appId =
      this.configService.get<string>('SPEECH_XFYUN_APP_ID') ??
      this.configService.get<string>('SPEECH_APP_ID');
    const apiKey =
      this.configService.get<string>('SPEECH_XFYUN_API_KEY') ??
      this.configService.get<string>('SPEECH_API_KEY');
    const timeoutMs = Number(
      this.configService.get<string>('SPEECH_TIMEOUT_MS') ?? '8000',
    );

    if (!endpoint || !appId || !apiKey) {
      throw new ServiceUnavailableException('讯飞语音评测配置缺失');
    }

    const audioBytes = await this.fetchAudioBytes(request.audioUrl, timeoutMs);
    const audioBase64 = Buffer.from(audioBytes).toString('base64');

    const xParam = this.buildXfyunXParam();
    const curTime = `${Math.floor(Date.now() / 1000)}`;
    const checkSum = createHash('md5')
      .update(`${apiKey}${curTime}${xParam}`)
      .digest('hex');

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8',
          'X-Appid': appId,
          'X-CurTime': curTime,
          'X-Param': xParam,
          'X-CheckSum': checkSum,
        },
        body: new URLSearchParams({
          audio: audioBase64,
          text: request.targetText,
        }).toString(),
      });

      if (!response.ok) {
        throw new ServiceUnavailableException(
          `讯飞语音评测请求失败: ${response.status}`,
        );
      }

      const payload = (await response.json()) as XfyunIseResponse;
      const code = Number(payload.code ?? -1);
      if (Number.isNaN(code) || code !== 0) {
        throw new ServiceUnavailableException(
          `讯飞语音评测失败: ${payload.desc ?? payload.code ?? 'unknown'}`,
        );
      }

      const resultText = this.decodeXfyunResult(payload.data ?? '');
      const parsed = this.parseXfyunResult(resultText);

      if (!parsed) {
        throw new ServiceUnavailableException('讯飞语音评测结果解析失败');
      }

      return parsed;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      this.logger.warn(`讯飞语音评测网络异常: ${(error as Error).message}`);
      throw new ServiceUnavailableException('讯飞语音评测服务暂不可用');
    }
  }

  private async evaluateByCustomJson(
    request: SpeechEvaluationRequest,
  ): Promise<SpeechEvaluationResult> {
    const apiUrl = this.configService.get<string>('SPEECH_API_URL');
    const apiKey = this.configService.get<string>('SPEECH_API_KEY');
    const timeoutMs = Number(
      this.configService.get<string>('SPEECH_TIMEOUT_MS') ?? '8000',
    );

    if (!apiUrl) {
      throw new ServiceUnavailableException('语音评测配置缺失');
    }

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          lessonId: request.lessonId,
          sentenceId: request.sentenceId,
          audioUrl: request.audioUrl,
          targetText: request.targetText,
          language: 'en-US',
        }),
      });

      if (!response.ok) {
        throw new ServiceUnavailableException(
          `语音评测请求失败: ${response.status}`,
        );
      }

      const payload = (await response.json()) as CustomSpeechApiResponse;
      const score = payload.score ?? payload;

      const normalized: SpeechEvaluationResult = {
        overall: this.normalizeScore(score.overall),
        fluency: this.normalizeScore(score.fluency),
        pronunciation: this.normalizeScore(score.pronunciation),
        completeness: this.normalizeScore(score.completeness),
        errors: payload.errors?.filter(Boolean) ?? [],
      };

      if (
        normalized.overall < 0 ||
        normalized.fluency < 0 ||
        normalized.pronunciation < 0 ||
        normalized.completeness < 0
      ) {
        throw new ServiceUnavailableException('语音评测返回格式无效');
      }

      return normalized;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }

      this.logger.warn(`语音评测网络异常: ${(error as Error).message}`);
      throw new ServiceUnavailableException('语音评测服务暂不可用');
    }
  }

  private buildXfyunXParam() {
    const payload = {
      aue: this.configService.get<string>('SPEECH_XFYUN_AUE') ?? 'raw',
      auf:
        this.configService.get<string>('SPEECH_XFYUN_AUF') ??
        'audio/L16;rate=16000',
      ent: this.configService.get<string>('SPEECH_XFYUN_ENT') ?? 'en_vip',
      category:
        this.configService.get<string>('SPEECH_XFYUN_CATEGORY') ??
        'read_sentence',
      cmd: this.configService.get<string>('SPEECH_XFYUN_CMD') ?? 'ssb',
      tte: this.configService.get<string>('SPEECH_XFYUN_TTE') ?? 'utf-8',
    };

    return Buffer.from(JSON.stringify(payload)).toString('base64');
  }

  private async fetchAudioBytes(audioUrl: string, timeoutMs: number) {
    const maxBytes = Number(
      this.configService.get<string>('SPEECH_MAX_AUDIO_BYTES') ??
        `${4 * 1024 * 1024}`,
    );

    const response = await fetch(audioUrl, {
      method: 'GET',
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      throw new ServiceUnavailableException(`录音下载失败: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength > maxBytes) {
      throw new ServiceUnavailableException('录音文件过大，超过供应商限制');
    }

    return new Uint8Array(arrayBuffer);
  }

  private decodeXfyunResult(rawData: string) {
    if (!rawData) {
      return '';
    }

    const trimmed = rawData.trim();
    if (trimmed.startsWith('<') || trimmed.startsWith('{')) {
      return trimmed;
    }

    try {
      return Buffer.from(trimmed, 'base64').toString('utf8').trim();
    } catch {
      return trimmed;
    }
  }

  private parseXfyunResult(resultText: string): SpeechEvaluationResult | null {
    if (!resultText) {
      return null;
    }

    const scoreMap = this.extractScoreMap(resultText);

    const fluency = this.normalizeScore(
      scoreMap.fluency_score ?? scoreMap.fluency,
    );
    const pronunciation = this.normalizeScore(
      scoreMap.standard_score ??
        scoreMap.pronunciation_score ??
        scoreMap.accuracy_score,
    );
    const completeness = this.normalizeScore(
      scoreMap.integrity_score ??
        scoreMap.completeness_score ??
        scoreMap.completion_score,
    );

    let overall = this.normalizeScore(
      scoreMap.total_score ?? scoreMap.overall_score,
    );

    if (overall < 0) {
      const validScores = [fluency, pronunciation, completeness].filter(
        (value) => value >= 0,
      );
      if (validScores.length === 0) {
        return null;
      }
      overall = Math.round(
        validScores.reduce((sum, value) => sum + value, 0) / validScores.length,
      );
    }

    const safeFluency = fluency >= 0 ? fluency : overall;
    const safePronunciation = pronunciation >= 0 ? pronunciation : overall;
    const safeCompleteness = completeness >= 0 ? completeness : overall;

    const errors: string[] = [];
    if (safePronunciation < 75) {
      errors.push('元音发音不稳定（建议放慢语速并拉长重读音节）');
    }
    if (safeFluency < 72) {
      errors.push('停顿较多（建议先跟标准音频分块练习）');
    }
    if (safeCompleteness < 75) {
      errors.push('句尾吞音（注意句尾辅音闭口）');
    }

    return {
      overall,
      fluency: safeFluency,
      pronunciation: safePronunciation,
      completeness: safeCompleteness,
      errors,
    };
  }

  private extractScoreMap(input: string) {
    const scoreMap: Record<string, number> = {};

    const xmlTagRegex = /<([a-z_]+)>\s*([0-9.]+)\s*<\/[a-z_]+>/gi;
    for (const match of input.matchAll(xmlTagRegex)) {
      const key = match[1]?.toLowerCase();
      const value = Number(match[2]);
      if (key && !Number.isNaN(value)) {
        scoreMap[key] = value;
      }
    }

    const jsonKeyRegex = /"([a-z_]+)"\s*:\s*([0-9.]+)/gi;
    for (const match of input.matchAll(jsonKeyRegex)) {
      const key = match[1]?.toLowerCase();
      const value = Number(match[2]);
      if (key && !Number.isNaN(value)) {
        scoreMap[key] = value;
      }
    }

    return scoreMap;
  }

  private normalizeScore(value: number | undefined) {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return -1;
    }

    if (value >= 0 && value <= 1) {
      return Math.round(value * 100);
    }

    if (value > 1 && value <= 5) {
      return Math.round(value * 20);
    }

    return Math.max(0, Math.min(100, Math.round(value)));
  }
}
