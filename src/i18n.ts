export type Lang = 'ja' | 'en';

/** A string shown in both languages, or one string used for both. */
export type Text = string | { ja: string; en: string };

export const t = (value: Text, lang: Lang): string => (typeof value === 'string' ? value : value[lang]);

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix a site-absolute path with the configured base, e.g. '/en/' -> '/portfolio/en/'. */
export const url = (path: string): string => `${BASE}${path}`;

export const paths: Record<Lang, string> = { ja: url('/'), en: url('/en/') };

export const ui = {
  otherLang: { ja: 'English', en: '日本語' },
  projects: { ja: 'プロジェクト', en: 'Projects' },
  experience: { ja: '経歴', en: 'Experience' },
  education: { ja: '学歴', en: 'Education' },
  awards: { ja: '受賞・コンテスト', en: 'Awards and contests' },
  awardsNote: {
    ja: 'プロジェクトでの受賞は、各プロジェクトの説明に書いています。',
    en: 'Awards for projects are listed with each project.',
  },
  skills: { ja: 'スキル', en: 'Skills' },
  contact: { ja: '連絡先', en: 'Contact' },
  contactText: {
    ja: 'インターンシップや研究についてのご連絡は、メールでお願いします。',
    en: 'For internships or research, please email me.',
  },
  stack: { ja: '使用技術：', en: 'Built with ' },
  skip: { ja: '本文へ移動', en: 'Skip to content' },
  updated: { ja: '最終更新：', en: 'Updated ' },
  source: { ja: 'このサイトのソースコード', en: 'Source code for this site' },
  demoAlt: {
    ja: 'Handyで新しい手話を2回録画して登録し、その場で認識している画面',
    en: 'Handy registering a new sign from two recordings, then recognizing it live',
  },
  photoAlt: { ja: '田上陽太の写真', en: 'Photo of Yota Taue' },
  canvasLabel: {
    ja: 'MediaPipeで取り出した手の関節の動き',
    en: 'Hand joints tracked by MediaPipe, moving through a sign',
  },
  note: {
    ja: '上の手は、Handyのデモ映像から取り出した手の動きです。カメラをオンにすると、あなたの手をこのブラウザの中で認識します。映像は送信されません。',
    en: 'The hand above is replayed from landmarks in the Handy demo video. Turn on your camera to track your own hand in this browser. The video is never uploaded.',
  },
  start: { ja: 'カメラで試す', en: 'Try it with your camera' },
  stop: { ja: 'カメラを止める', en: 'Stop camera' },
  loading: { ja: '手のモデルを読み込んでいます…', en: 'Loading the hand model…' },
  noHand: { ja: 'カメラに手を映してください。', en: 'Hold a hand up to the camera.' },
  denied: {
    ja: 'カメラの使用が許可されませんでした。ブラウザのサイト設定から許可できます。',
    en: "Camera access was blocked. You can allow it in your browser's site settings.",
  },
  noCamera: { ja: 'カメラが見つかりませんでした。', en: 'No camera was found.' },
  failed: {
    ja: '手のモデルを読み込めませんでした。ページを再読み込みして、もう一度お試しください。',
    en: "The hand model didn't load. Reload the page and try again.",
  },
} satisfies Record<string, Text>;
