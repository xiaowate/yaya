import type { ContentCard, FaqItem, SectionNavItem } from '@/lib/types';

export const navItems: SectionNavItem[] = [
  { id: 'pain-points', label: '学习难点' },
  { id: 'learning-method', label: '学习方法' },
  { id: 'features', label: '核心功能' },
  { id: 'course-example', label: '课程示例' },
  { id: 'testimonials', label: '学员反馈' },
  { id: 'faq', label: '常见问题' },
  { id: 'final-cta', label: '免费领取' },
];

export const painPoints: ContentCard[] = [
  {
    title: '不敢开口',
    description: '知道单词却连不成句，真实场景里容易卡壳。',
  },
  {
    title: '缺少反馈',
    description: '没人指出发音和表达问题，练习效率低。',
  },
  {
    title: '坚持困难',
    description: '缺乏清晰路径与复盘机制，三天热度后就中断。',
  },
];

export const methodSteps: ContentCard[] = [
  {
    title: '1. 学句子',
    description: '围绕高频生活场景拆解核心表达，先学会“能用”。',
  },
  {
    title: '2. 跟读评测',
    description: '即时发音评分与细节提示，快速修正常见口语错误。',
  },
  {
    title: '3. AI 对话',
    description: '进入场景模拟对话，边说边得到中文纠错反馈。',
  },
  {
    title: '4. 复习打卡',
    description: '每日 10-15 分钟，利用复习机制把表达变成习惯。',
  },
];

export const featureCards: ContentCard[] = [
  {
    title: '课程路线图',
    description: '从零基础到真实表达，按阶段解锁学习内容。',
  },
  {
    title: '发音评分',
    description: '句级打分 + 问题定位，知道该改什么。',
  },
  {
    title: '场景对话',
    description: '围绕点餐、问路、社交等真实情境持续练习。',
  },
  {
    title: '纠错反馈',
    description: '给出简明中文说明，帮助你理解并立即修正。',
  },
  {
    title: '学习统计',
    description: '记录完成率、连续学习天数和阶段进展。',
  },
  {
    title: '复习机制',
    description: '每日打卡结合复习提醒，减少遗忘并形成闭环。',
  },
];

export const testimonials: ContentCard[] = [
  {
    title: '职场新人 · 王同学',
    description: '以前开会几乎不说英语。坚持两周后，能完整表达自己的观点。',
  },
  {
    title: '考研党 · 李同学',
    description: '每天 15 分钟的节奏很友好，跟读评分让我知道问题出在哪。',
  },
  {
    title: '出国准备 · 陈同学',
    description: 'AI 对话很像真实场景，出行和点餐表达明显更顺了。',
  },
];

export const faqList: FaqItem[] = [
  {
    question: '适合哪些人？',
    answer: '适合零基础和久学不开口的学习者，也适合想提升表达流畅度的人。',
  },
  {
    question: '每天需要多久？',
    answer: '建议每天 10-15 分钟，持续练习比一次性长时间学习更有效。',
  },
  {
    question: '零基础可以用吗？',
    answer: '可以。课程从高频句型和场景入手，重点是先敢说、再说准。',
  },
  {
    question: '怎么保证能坚持？',
    answer: '我们用路线图、打卡和复习提醒形成闭环，降低中断概率。',
  },
];
