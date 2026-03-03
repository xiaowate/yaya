import { FeatureGrid } from '@/components/FeatureGrid';
import { Hero } from '@/components/Hero';
import { LeadForm } from '@/components/LeadForm';
import { faqList, featureCards, methodSteps, navItems, painPoints, testimonials } from '@/lib/content';

export default function HomePage() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-brand-500/10 bg-white/85 backdrop-blur">
        <div className="section-shell flex items-center justify-between py-3">
          <a href="#top" className="font-accent text-base font-extrabold text-brand-600 md:text-lg">
            英语开口入门
          </a>
          <nav aria-label="页面导航" className="hidden gap-4 text-sm text-[var(--text-600)] md:flex">
            {navItems.map(item => (
              <a key={item.id} href={`#${item.id}`} className="transition hover:text-brand-600">
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="top" className="pb-16">
        <Hero />

        <section className="section-shell pb-12" aria-label="首屏线索收集">
          <LeadForm formId="lead-form-hero" />
        </section>

        <section id="pain-points" className="section-shell pb-12">
          <h2 className="text-2xl font-bold text-[var(--text-900)] md:text-3xl">你可能也在经历这些口语难点</h2>
          <p className="mt-2 text-sm text-[var(--text-600)] md:text-base">问题被看见，才有机会真正解决。</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {painPoints.map((item, index) => (
              <article
                key={item.title}
                className="card-stagger panel p-5"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <h3 className="text-lg font-bold text-[var(--text-900)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-600)]">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="learning-method" className="section-shell pb-12">
          <h2 className="text-2xl font-bold text-[var(--text-900)] md:text-3xl">四步学习闭环</h2>
          <p className="mt-2 text-sm text-[var(--text-600)] md:text-base">从输入到输出，每一步都有明确目标与反馈。</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {methodSteps.map((step, index) => (
              <article
                key={step.title}
                className="card-stagger panel p-5"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <h3 className="text-lg font-bold text-brand-600">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-600)]">{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="section-shell pb-12">
          <h2 className="text-2xl font-bold text-[var(--text-900)] md:text-3xl">核心功能</h2>
          <p className="mt-2 text-sm text-[var(--text-600)] md:text-base">围绕真实开口场景设计，不做“只看不说”的课程。</p>
          <div className="mt-5">
            <FeatureGrid items={featureCards} />
          </div>
        </section>

        <section id="course-example" className="section-shell pb-12">
          <h2 className="text-2xl font-bold text-[var(--text-900)] md:text-3xl">课程示例：咖啡店点单</h2>
          <p className="mt-2 text-sm text-[var(--text-600)] md:text-base">
            目标：从“只会单词”到“完整表达需求”，预计 12 分钟完成一轮学习。
          </p>
          <div className="panel mt-5 p-6">
            <ol className="space-y-3 text-sm text-[var(--text-600)]">
              <li>
                <strong className="text-[var(--text-900)]">步骤 1：</strong>学习句型 “I would like a latte, please.”
              </li>
              <li>
                <strong className="text-[var(--text-900)]">步骤 2：</strong>跟读并获取发音评分，重点修正重音和连读。
              </li>
              <li>
                <strong className="text-[var(--text-900)]">步骤 3：</strong>进入 AI 对话，完成“点单-加糖-打包”连续表达。
              </li>
              <li>
                <strong className="text-[var(--text-900)]">步骤 4：</strong>打卡并自动加入复习计划，巩固当日表达。
              </li>
            </ol>
          </div>
        </section>

        <section id="testimonials" className="section-shell pb-12">
          <h2 className="text-2xl font-bold text-[var(--text-900)] md:text-3xl">用户反馈</h2>
          <p className="mt-2 text-sm text-[var(--text-600)] md:text-base">以下为示例反馈占位，后续可替换真实学员案例。</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {testimonials.map((item, index) => (
              <article
                key={item.title}
                className="card-stagger panel p-5"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <h3 className="text-base font-bold text-[var(--text-900)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-600)]">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className="section-shell pb-12">
          <h2 className="text-2xl font-bold text-[var(--text-900)] md:text-3xl">常见问题</h2>
          <div className="mt-5 space-y-3">
            {faqList.map(item => (
              <article key={item.question} className="panel p-5">
                <h3 className="text-base font-bold text-[var(--text-900)]">{item.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-600)]">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="final-cta" className="section-shell pb-12">
          <LeadForm
            formId="lead-form-final"
            title="免费领取口语训练计划"
            description="填写后我们会在 7 天内发送你的个性化建议。"
          />
        </section>
      </main>

      <footer className="border-t border-brand-500/10 py-6">
        <div className="section-shell flex flex-col gap-2 text-sm text-[var(--text-600)] md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} 英语开口入门</p>
          <p>联系入口：contact@english-starter.example（占位）</p>
        </div>
      </footer>
    </>
  );
}
