export interface WechatIdentity {
  openId: string;
  unionId: string | null;
  nickname?: string;
  avatarUrl?: string | null;
}

export interface WechatAuthProvider {
  getIdentity(code: string): Promise<WechatIdentity>;
}

export interface SpeechEvaluationRequest {
  lessonId: string;
  sentenceId: string;
  audioUrl: string;
  targetText: string;
}

export interface SpeechEvaluationResult {
  overall: number;
  fluency: number;
  pronunciation: number;
  completeness: number;
  errors: string[];
}

export interface SpeechEvaluationProvider {
  evaluate(request: SpeechEvaluationRequest): Promise<SpeechEvaluationResult>;
}

export interface DialogueGenerationRequest {
  scenario: string;
  userMessage: string;
}

export interface DialogueGenerationResult {
  reply: string;
  correction: string;
}

export interface DialogueAiProvider {
  generate(
    request: DialogueGenerationRequest,
  ): Promise<DialogueGenerationResult>;
}
