# 官网生产环境上线检查清单

适用项目：`/Users/xiaoyingli/Documents/New project/apps/web`（Next.js 官网）

## 1. 上线前检查（必须）

- [ ] 代码冻结并打版本标签（示例：`release/web-v1.0.0`）
- [ ] 核心页面和文案已完成最终确认（含 Footer 联系方式）
- [ ] 构建产物未入库（已忽略 `apps/web/.next/`）
- [ ] 无密钥、Token、`.env` 等敏感信息被提交
- [ ] 本地验证通过：

```bash
cd "/Users/xiaoyingli/Documents/New project"
pnpm install --no-frozen-lockfile
pnpm --filter web test
pnpm --filter web build
pnpm --filter web start
```

## 2. Vercel 配置检查（必须）

- [ ] `Root Directory` = `apps/web`
- [ ] `Framework Preset` = `Next.js`
- [ ] `Install Command` = `pnpm install --no-frozen-lockfile`
- [ ] `Build Command` = `pnpm --filter web build`
- [ ] 生产分支已设置为主分支（避免误发）

## 3. 域名与 HTTPS（必须）

- [ ] 自定义域名已绑定 Vercel 项目
- [ ] DNS 记录配置正确并已生效
- [ ] HTTPS 证书签发成功
- [ ] `http://` 已自动跳转 `https://`

## 4. SEO 基础检查（建议）

- [ ] `title` 与 `description` 已配置且符合品牌定位
- [ ] 页面 `lang="zh-CN"` 已确认
- [ ] 已提供 `robots.txt`
- [ ] 已提供 `sitemap.xml`
- [ ] 已设置 canonical URL
- [ ] 已配置 Open Graph（分享标题、描述、图片）

## 5. 性能与可用性（建议）

- [ ] 移动端（<768）展示正常，无溢出和遮挡
- [ ] 平板端（768-1023）展示正常
- [ ] 桌面端（>=1024）展示正常
- [ ] 表单校验逻辑正常（姓名必填、邮箱/微信格式）
- [ ] 两个 CTA 表单均可提交并返回成功提示
- [ ] Lighthouse 目标达到：Performance/SEO/Best Practices/Accessibility >= 90

## 6. 上线当天操作（必须）

- [ ] 发布前 10 分钟再次执行：

```bash
cd "/Users/xiaoyingli/Documents/New project"
pnpm --filter web test
pnpm --filter web build
```

- [ ] 在 Vercel 执行生产部署
- [ ] 部署后立即进行冒烟测试：
- [ ] 首页可正常打开
- [ ] 顶部锚点导航可跳转
- [ ] `立即开始` 与底部 CTA 可正常触发表单流程

## 7. 上线后 24 小时检查（建议）

- [ ] 查看 Vercel Deploy 日志，无构建/运行异常
- [ ] 关注 404/500 与可用性告警
- [ ] 收集首批用户反馈并记录迭代项

## 8. 回滚预案（必须）

- [ ] 确认 Vercel 上一个稳定版本可一键回滚
- [ ] 明确回滚触发条件（如白屏、关键功能不可用、提交流程失效）
- [ ] 回滚后执行同等冒烟测试并通知相关人员

