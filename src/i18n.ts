export type Lang = 'en' | 'ja';

/** A string shown in both languages, or one string used for both. */
export type Text = string | { en: string; ja: string };

export const t = (value: Text, lang: Lang): string => (typeof value === 'string' ? value : value[lang]);

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix a site-absolute path with the configured base, e.g. '/ja/' -> '/portfolio/ja/'. */
export const url = (path: string): string => `${BASE}${path}`;

export const paths: Record<Lang, string> = { en: url('/'), ja: url('/ja/') };

export const ui = {
  featured: { en: 'Featured project', ja: 'メインプロジェクト' },
  projects: { en: 'Other projects', ja: 'その他のプロジェクト' },
  experience: { en: 'Experience', ja: '経歴' },
  education: { en: 'Education', ja: '学歴' },
  awards: { en: 'Awards', ja: '受賞歴' },
  skills: { en: 'Skills', ja: 'スキル' },
  interests: { en: 'Interests', ja: '関心分野' },
  myRole: { en: 'My role', ja: '担当' },
  now: { en: 'Now', ja: '現在' },
  email: { en: 'Email', ja: 'メール' },
  skip: { en: 'Skip to content', ja: '本文へスキップ' },
  theme: { en: 'Toggle dark mode', ja: 'ダークモード切り替え' },
  updated: { en: 'Last updated', ja: '最終更新' },
  source: { en: 'Source', ja: 'ソース' },
  demoAlt: {
    en: 'Handy registering a new sign from two recordings, then recognizing it live',
    ja: 'Handyが2回の録画から新しい手話を登録し、リアルタイムで認識する様子',
  },
} satisfies Record<string, Text>;
