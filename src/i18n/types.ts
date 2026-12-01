export type Locale = 'zh' | 'en';

export interface Localized<T = string> {
  zh: T;
  en: T;
}
