import Link from 'next/link';

export function Hero() {
  return (
    <section className="section-shell grid gap-8 pb-12 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-16">
      <div className="hero-enter">
        <p className="font-accent mb-4 inline-flex rounded-full border border-brand-500/20 bg-white px-4 py-1 text-sm font-semibold text-brand-600">
          英语口语练习官方网站
        </p>
        <h1 className="text-4xl font-bold leading-tight text-[var(--text-900)] md:text-5xl">
          英语开口入门
          <span className="font-accent block text-brand-600">每天 10-15 分钟，敢说、会说、说得自然</span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-600)] md:text-lg">
          通过“学句子-跟读评测-AI 对话-复习打卡”完整闭环，把你从“看得懂”带到“开口用得上”。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="#lead-form-hero"
            className="rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-600"
          >
            立即开始
          </Link>
          <Link
            href="#course-example"
            className="rounded-xl border border-brand-500/30 bg-white px-6 py-3 text-sm font-semibold text-brand-600 transition hover:-translate-y-0.5 hover:border-brand-500"
          >
            查看课程体系
          </Link>
        </div>
      </div>

      <div className="hero-enter panel p-6 [animation-delay:120ms]">
        <h2 className="text-xl font-bold text-[var(--text-900)]">为什么这套方法更容易坚持？</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--text-600)]">
          <li>· 每次练习都有明确动作，不会“学了很多却不知道怎么用”。</li>
          <li>· 每次开口都有反馈，不再靠猜测自己说得对不对。</li>
          <li>· 每次完成都有记录，持续形成正向学习习惯。</li>
        </ul>
      </div>
    </section>
  );
}
