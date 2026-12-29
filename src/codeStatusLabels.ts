import type { CodeStatus } from './papers';

export const codeStatusLabels: Record<'zh' | 'en', Record<CodeStatus, string>> = {
  zh: {
    available: '代码已公开',
    partial: '部分代码',
    announced: '代码预告',
    none: '暂无公开代码',
    unofficial: '非官方实现',
  },
  en: {
    available: 'Code available',
    partial: 'Partial code',
    announced: 'Code announced',
    none: 'No public code',
    unofficial: 'Unofficial implementation',
  },
};
