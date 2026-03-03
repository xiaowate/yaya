import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

const providerEnvKeys = [
  'WECHAT_PROVIDER_MODE',
  'WECHAT_APP_ID',
  'WECHAT_APP_SECRET',
  'WECHAT_OAUTH_URL',
  'WECHAT_USERINFO_URL',
  'WECHAT_FETCH_USERINFO',
  'WECHAT_TIMEOUT_MS',
  'SPEECH_PROVIDER_MODE',
  'SPEECH_VENDOR',
  'SPEECH_API_URL',
  'SPEECH_APP_ID',
  'SPEECH_API_KEY',
  'SPEECH_XFYUN_API_URL',
  'SPEECH_XFYUN_APP_ID',
  'SPEECH_XFYUN_API_KEY',
  'SPEECH_XFYUN_AUE',
  'SPEECH_XFYUN_AUF',
  'SPEECH_XFYUN_ENT',
  'SPEECH_XFYUN_CATEGORY',
  'SPEECH_XFYUN_CMD',
  'SPEECH_XFYUN_TTE',
  'SPEECH_MAX_AUDIO_BYTES',
  'SPEECH_TIMEOUT_MS',
  'LLM_PROVIDER_MODE',
  'LLM_VENDOR',
  'LLM_API_URL',
  'LLM_API_KEY',
  'LLM_MODEL',
  'LLM_DEEPSEEK_API_URL',
  'LLM_DEEPSEEK_API_KEY',
  'LLM_DEEPSEEK_MODEL',
  'LLM_TIMEOUT_MS',
] as const;

describe('API V1 (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    providerEnvKeys.forEach((key) => {
      delete process.env[key];
    });

    app = await createTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /v1/auth/wechat/mobile-login should return tokens', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/auth/wechat/mobile-login')
      .send({ code: 'test_login_code' })
      .expect(201);

    expect(response.body.accessToken).toBeDefined();
    expect(response.body.refreshToken).toBeDefined();
    expect(response.body.userProfile.userId).toBeDefined();
  });

  it('GET /v1/users/me should reject unauthorized requests', async () => {
    await request(app.getHttpServer()).get('/v1/users/me').expect(401);
  });

  it('should finish the core learning flow', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/v1/auth/wechat/mobile-login')
      .send({ code: 'flow_user_code' })
      .expect(201);

    const accessToken = loginResponse.body.accessToken as string;
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    const roadmap = await request(app.getHttpServer())
      .get('/v1/roadmap')
      .set(authHeader)
      .expect(200);

    const firstLessonId = roadmap.body.currentLessonId as string;
    expect(firstLessonId).toBeDefined();

    const lesson = await request(app.getHttpServer())
      .get(`/v1/lessons/${firstLessonId}`)
      .set(authHeader)
      .expect(200);

    const sentenceId = lesson.body.sentences[0].id as string;

    await request(app.getHttpServer())
      .post(`/v1/lessons/${firstLessonId}/start`)
      .set(authHeader)
      .expect(201);

    const upload = await request(app.getHttpServer())
      .post('/v1/speech/upload-url')
      .set(authHeader)
      .send({ fileName: 'sample.m4a' })
      .expect(201);

    const speech = await request(app.getHttpServer())
      .post('/v1/speech/evaluate')
      .set(authHeader)
      .send({
        lessonId: firstLessonId,
        sentenceId,
        audioUrl: upload.body.fileUrl,
      })
      .expect(201);

    expect(speech.body.score.overall).toBeGreaterThanOrEqual(0);

    await request(app.getHttpServer())
      .post(`/v1/lessons/${firstLessonId}/complete`)
      .set(authHeader)
      .send({ durationSeconds: 600, score: 82 })
      .expect(201);

    const session = await request(app.getHttpServer())
      .post('/v1/dialogue/sessions')
      .set(authHeader)
      .send({ lessonId: firstLessonId })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/v1/dialogue/sessions/${session.body.sessionId}/messages`)
      .set(authHeader)
      .send({ content: 'i am from shanghai' })
      .expect(201);

    const dashboard = await request(app.getHttpServer())
      .get('/v1/progress/dashboard')
      .set(authHeader)
      .expect(200);

    expect(dashboard.body.completedLessons).toBe(1);

    const checkin = await request(app.getHttpServer())
      .post('/v1/review/checkin')
      .set(authHeader)
      .send({})
      .expect(201);

    expect(checkin.body.streak.currentDays).toBeGreaterThanOrEqual(1);
  });

  it('should degrade speech and dialogue gracefully when real providers fail', async () => {
    await app.close();

    process.env.SPEECH_PROVIDER_MODE = 'real';
    process.env.SPEECH_VENDOR = 'xfyun_ise_webapi';
    process.env.SPEECH_XFYUN_API_URL = 'http://127.0.0.1:9/ise';
    process.env.SPEECH_XFYUN_APP_ID = 'demo-app-id';
    process.env.SPEECH_XFYUN_API_KEY = 'demo-api-key';
    process.env.SPEECH_TIMEOUT_MS = '100';
    process.env.LLM_PROVIDER_MODE = 'real';
    process.env.LLM_VENDOR = 'deepseek';
    process.env.LLM_DEEPSEEK_API_URL = 'http://127.0.0.1:9/chat-completions';
    process.env.LLM_DEEPSEEK_API_KEY = 'dummy-key';
    process.env.LLM_TIMEOUT_MS = '100';

    app = await createTestApp();

    const loginResponse = await request(app.getHttpServer())
      .post('/v1/auth/wechat/mobile-login')
      .send({ code: 'fallback_flow_user' })
      .expect(201);

    const accessToken = loginResponse.body.accessToken as string;
    const authHeader = { Authorization: `Bearer ${accessToken}` };

    const roadmap = await request(app.getHttpServer())
      .get('/v1/roadmap')
      .set(authHeader)
      .expect(200);

    const firstLessonId = roadmap.body.currentLessonId as string;

    const lesson = await request(app.getHttpServer())
      .get(`/v1/lessons/${firstLessonId}`)
      .set(authHeader)
      .expect(200);

    const sentenceId = lesson.body.sentences[0].id as string;

    const upload = await request(app.getHttpServer())
      .post('/v1/speech/upload-url')
      .set(authHeader)
      .send({ fileName: 'fallback.m4a' })
      .expect(201);

    const speech = await request(app.getHttpServer())
      .post('/v1/speech/evaluate')
      .set(authHeader)
      .send({
        lessonId: firstLessonId,
        sentenceId,
        audioUrl: upload.body.fileUrl,
      })
      .expect(201);

    expect(speech.body.score.overall).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(speech.body.errors)).toBe(true);

    const session = await request(app.getHttpServer())
      .post('/v1/dialogue/sessions')
      .set(authHeader)
      .send({ lessonId: firstLessonId })
      .expect(201);

    const dialogue = await request(app.getHttpServer())
      .post(`/v1/dialogue/sessions/${session.body.sessionId}/messages`)
      .set(authHeader)
      .send({ content: 'i need help booking a taxi' })
      .expect(201);

    expect(dialogue.body.assistantMessage.content).toContain('Great');
    expect(dialogue.body.assistantMessage.correction).toContain('中文纠错');
  });
});

async function createTestApp() {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const testApp = moduleFixture.createNestApplication();
  testApp.setGlobalPrefix('v1');
  await testApp.init();

  return testApp;
}
