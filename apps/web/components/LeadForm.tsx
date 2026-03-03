'use client';

import { FormEvent, useMemo, useState } from 'react';
import type { ContactType, LeadFormInput, LeadFormState } from '@/lib/types';

interface LeadFormProps {
  formId: string;
  title?: string;
  description?: string;
  className?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WECHAT_REGEX = /^[a-zA-Z][-_a-zA-Z0-9]{5,19}$/;

export function LeadForm({ formId, title, description, className }: LeadFormProps) {
  const [formData, setFormData] = useState<LeadFormInput>({
    name: '',
    contactType: 'email',
    contactValue: '',
    goal: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof LeadFormInput, string>>>({});
  const [formState, setFormState] = useState<LeadFormState>('idle');

  const contactPlaceholder = useMemo(() => {
    return formData.contactType === 'email' ? '请输入邮箱，如 name@example.com' : '请输入微信号，如 study_english01';
  }, [formData.contactType]);

  const validate = (payload: LeadFormInput) => {
    const nextErrors: Partial<Record<keyof LeadFormInput, string>> = {};

    if (!payload.name.trim()) {
      nextErrors.name = '请输入姓名';
    }

    if (!payload.contactValue.trim()) {
      nextErrors.contactValue = payload.contactType === 'email' ? '请输入邮箱地址' : '请输入微信号';
    } else {
      const valid = payload.contactType === 'email' ? EMAIL_REGEX.test(payload.contactValue.trim()) : WECHAT_REGEX.test(payload.contactValue.trim());
      if (!valid) {
        nextErrors.contactValue = payload.contactType === 'email' ? '邮箱格式不正确' : '微信号格式不正确';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormState('idle');

    const payload = {
      ...formData,
      name: formData.name.trim(),
      contactValue: formData.contactValue.trim(),
      goal: formData.goal.trim(),
    };

    const isValid = validate(payload);
    if (!isValid) {
      setFormState('error');
      return;
    }

    setFormState('submitting');

    await new Promise(resolve => {
      setTimeout(resolve, 600);
    });

    setFormState('success');
    setErrors({});
    setFormData(current => ({ ...current, goal: '' }));
  };

  return (
    <section id={formId} className={`panel p-6 ${className ?? ''}`.trim()}>
      <h2 className="text-2xl font-bold text-[var(--text-900)]">{title ?? '免费领取口语训练计划'}</h2>
      <p className="mt-2 text-sm text-[var(--text-600)]">
        {description ?? '填写信息后，我们将基于你的目标给出 7 天口语训练建议。'}
      </p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor={`${formId}-name`} className="mb-1 block text-sm font-semibold text-[var(--text-900)]">
            姓名
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            value={formData.name}
            onChange={event => setFormData(current => ({ ...current, name: event.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[var(--text-900)] outline-none transition focus:border-brand-500"
            placeholder="请输入你的姓名"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${formId}-name-error` : undefined}
          />
          {errors.name ? (
            <p id={`${formId}-name-error`} className="mt-1 text-xs text-red-600">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={`${formId}-contact-type`}
            className="mb-1 block text-sm font-semibold text-[var(--text-900)]"
          >
            联系方式类型
          </label>
          <select
            id={`${formId}-contact-type`}
            name="contactType"
            value={formData.contactType}
            onChange={event =>
              setFormData(current => ({ ...current, contactType: event.target.value as ContactType, contactValue: '' }))
            }
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[var(--text-900)] outline-none transition focus:border-brand-500"
          >
            <option value="email">邮箱</option>
            <option value="wechat">微信号</option>
          </select>
        </div>

        <div>
          <label
            htmlFor={`${formId}-contact-value`}
            className="mb-1 block text-sm font-semibold text-[var(--text-900)]"
          >
            联系方式
          </label>
          <input
            id={`${formId}-contact-value`}
            name="contactValue"
            type="text"
            value={formData.contactValue}
            onChange={event => setFormData(current => ({ ...current, contactValue: event.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[var(--text-900)] outline-none transition focus:border-brand-500"
            placeholder={contactPlaceholder}
            aria-invalid={Boolean(errors.contactValue)}
            aria-describedby={errors.contactValue ? `${formId}-contact-error` : undefined}
          />
          {errors.contactValue ? (
            <p id={`${formId}-contact-error`} className="mt-1 text-xs text-red-600">
              {errors.contactValue}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${formId}-goal`} className="mb-1 block text-sm font-semibold text-[var(--text-900)]">
            你的学习目标（可选）
          </label>
          <textarea
            id={`${formId}-goal`}
            name="goal"
            rows={3}
            value={formData.goal}
            onChange={event => setFormData(current => ({ ...current, goal: event.target.value }))}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[var(--text-900)] outline-none transition focus:border-brand-500"
            placeholder="例如：希望 2 个月内实现旅行场景流畅交流"
          />
        </div>

        <button
          type="submit"
          disabled={formState === 'submitting'}
          className="w-full rounded-lg bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {formState === 'submitting' ? '提交中...' : '免费领取口语训练计划'}
        </button>
      </form>

      {formState === 'success' ? (
        <p className="mt-3 text-sm font-medium text-emerald-700" role="status">
          提交成功，我们会在 7 天内给你发送个性化建议。
        </p>
      ) : null}

      {formState === 'error' && Object.keys(errors).length > 0 ? (
        <p className="mt-3 text-sm font-medium text-red-600" role="alert">
          请先修正表单错误后再提交。
        </p>
      ) : null}
    </section>
  );
}
