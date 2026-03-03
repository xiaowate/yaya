# 英语入门 App Monorepo

React Native + NestJS 的从零实现骨架，覆盖以下 V1 能力：

- 微信登录与 JWT 鉴权
- 课程路线图 / 课时学习 / 跟读评测 / AI 对话
- 学习进度看板与每日复习打卡
- PostgreSQL + Redis 本地开发环境（`docker-compose`）
- 第三方 Provider 抽象（`mock/real` 模式切换）

## 目录结构

- `apps/api`: NestJS 后端（V1 接口全部已实现）
- `apps/mobile`: React Native 客户端（主学习闭环页面）
- `apps/web`: Next.js 官网（英语口语练习单页 + 线索收集表单）
- `apps/api/prisma/schema.prisma`: V1 数据模型定义

## 快速开始

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
docker compose up -d
pnpm --filter api start:dev
pnpm --filter mobile start
pnpm --filter web dev
```

## 官网（Web）

- 技术栈：Next.js + Tailwind CSS
- 页面：单页官网（品牌介绍、功能模块、FAQ、双表单 CTA）
- 表单：前端本地 mock 提交，不调用后端接口

### Web 开发与验证

```bash
pnpm --filter web dev
pnpm --filter web test
pnpm --filter web build
```

## 关键接口（已实现）

- `POST /v1/auth/wechat/mobile-login`
- `POST /v1/auth/refresh`
- `GET /v1/users/me`
- `PATCH /v1/users/me`
- `GET /v1/roadmap`
- `GET /v1/lessons/:lessonId`
- `POST /v1/lessons/:lessonId/start`
- `POST /v1/lessons/:lessonId/complete`
- `POST /v1/speech/upload-url`
- `POST /v1/speech/evaluate`
- `POST /v1/dialogue/sessions`
- `POST /v1/dialogue/sessions/:id/messages`
- `GET /v1/progress/dashboard`
- `POST /v1/review/checkin`

## 供应商协议（已接入）

- 微信登录：微信开放平台 OAuth
  - 第一步：`WECHAT_OAUTH_URL` 换取 `openid/unionid/access_token`
  - 第二步：`WECHAT_USERINFO_URL`（可选）拉取 `nickname/headimgurl`
- 语音评测：讯飞 ISE WebAPI（`SPEECH_VENDOR=xfyun_ise_webapi`）
  - 头部签名：`X-Appid`、`X-CurTime`、`X-Param`、`X-CheckSum`
  - 请求体：`application/x-www-form-urlencoded`，字段为 `audio`（base64）和 `text`
- AI 对话：DeepSeek Chat Completions（`LLM_VENDOR=deepseek`）
  - 默认端点：`https://api.deepseek.com/chat/completions`
  - 返回约束：`response_format={"type":"json_object"}`，解析 `reply/correction`

## 接入真实环境

默认是 `mock`，切到真实服务时把 `apps/api/.env` 调整为：

```bash
WECHAT_PROVIDER_MODE=real
SPEECH_PROVIDER_MODE=real
LLM_PROVIDER_MODE=real
```

并补齐真实密钥（通过环境变量注入，不要写入仓库）：

- 微信：`WECHAT_APP_ID`、`WECHAT_APP_SECRET`
- 讯飞：`SPEECH_XFYUN_APP_ID`、`SPEECH_XFYUN_API_KEY`
- DeepSeek：`LLM_DEEPSEEK_API_KEY`

## 降级策略

- 语音评测与 AI 对话在 `real` 模式失败时，会自动降级到本地策略。
- 降级目标是保证“学习主链路不断”：课程可继续完成，打卡与进度仍可更新。

## 测试

```bash
pnpm --filter api test:e2e
CI=1 pnpm --filter mobile test
```

## 说明

- 后端当前使用内存数据仓（用于快速验证业务闭环），同时提供 Prisma schema 对齐 PostgreSQL 持久化模型。
- 你后续可以只替换 provider 实现，而不改业务接口层。
