export type ContactType = 'email' | 'wechat';

export type LeadFormState = 'idle' | 'submitting' | 'success' | 'error';

export interface LeadFormInput {
  name: string;
  contactType: ContactType;
  contactValue: string;
  goal: string;
}

export type LandingSectionId =
  | 'pain-points'
  | 'learning-method'
  | 'features'
  | 'course-example'
  | 'testimonials'
  | 'faq'
  | 'final-cta';

export interface SectionNavItem {
  id: LandingSectionId;
  label: string;
}

export interface ContentCard {
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
