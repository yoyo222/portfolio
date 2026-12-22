export type Lang = 'en' | 'ja';

/** A string shown in both languages, or one string used for both. */
export type Text = string | { ja: string; en: string };

export const t = (value: Text, lang: Lang): string => (typeof value === 'string' ? value : value[lang]);

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix a site-absolute path with the configured base, e.g. '/ja/' -> '/portfolio/ja/'. */
export const url = (path: string): string => `${BASE}${path}`;

export const paths: Record<Lang, string> = { en: url('/'), ja: url('/ja/') };

export const ui = {
  langName: { ja: '日本語', en: 'English' },
  langShort: { ja: 'JA', en: 'EN' },
  language: { ja: '言語', en: 'Language' },
  darkTheme: { ja: 'ダークモード', en: 'Dark theme' },
  projects: { ja: 'プロジェクト', en: 'Projects' },
  experience: { ja: '経歴', en: 'Experience' },
  education: { ja: '学歴', en: 'Education' },
  awards: { ja: '受賞・コンテスト', en: 'Awards and contests' },
  awardsNote: {
    ja: 'プロジェクトでの受賞は、各プロジェクトの欄に記載しています。',
    en: 'Awards for projects are listed with each project.',
  },
  skills: { ja: 'スキル', en: 'Skills' },
  about: { ja: '自己紹介', en: 'About' },
  contact: { ja: '連絡先', en: 'Contact' },
  contactText: {
    ja: 'インターンシップや研究についてのご連絡は、メールでお願いします。',
    en: 'For internships or research, please email me.',
  },
  email: { ja: 'メール', en: 'Email' },
  stack: { ja: '使用技術', en: 'Built with' },
  skip: { ja: '本文へ移動', en: 'Skip to content' },
  updated: { ja: '最終更新：', en: 'Updated ' },
  source: { ja: 'このサイトのソースコード', en: 'Source code for this site' },
  photoAlt: { ja: '田上陽太の写真', en: 'Photo of Yota Taue' },
  demoAlt: {
    ja: 'Handyで新しい手話を2回録画して登録し、その場で認識している画面',
    en: 'Handy registering a new sign from two recordings, then recognizing it live',
  },

  // Signing figure in the hero
  canvasLabel: {
    ja: '体・顔・手の特徴点で描いた人が、アメリカ手話で「こんにちは、陽太です。はじめまして」と表している動き。名前は指文字で表している',
    en: 'A figure drawn from body, face and hand landmarks, signing “Hi, I’m Yota, nice to meet you” in American Sign Language, with the name fingerspelled',
  },
  asl: { ja: 'アメリカ手話', en: 'ASL' },
  translation: { ja: 'こんにちは、陽太です。はじめまして。', en: 'Hi, I’m Yota. Nice to meet you.' },
  replaySign: { ja: 'この手話から再生', en: 'Play from this sign' },
  pause: { ja: '一時停止', en: 'Pause' },
  play: { ja: '再生', en: 'Play' },
  note: {
    ja: 'WLASLデータセットの動画から、MediaPipeで体・顔・手の特徴点を取り出して描いています。名前の指文字は、データセットの各文字の手の形をつないだものです。カメラをオンにすると、あなたの手をこのブラウザの中で認識します。映像は送信されません。',
    en: 'Drawn from body, face and hand landmarks that I extracted with MediaPipe from WLASL dataset videos; the fingerspelled name joins the handshapes of each letter from the dataset. Turn on your camera to track your own hands; it runs in this browser and the video is never uploaded.',
  },
  start: { ja: 'カメラで試す', en: 'Try it with your camera' },
  stop: { ja: 'カメラを止める', en: 'Stop camera' },
  loading: { ja: '手のモデルを読み込んでいます…', en: 'Loading the hand model…' },
  tracking: { ja: '手を認識しています', en: 'Tracking your hands' },
  noHand: { ja: 'カメラに手を映してください', en: 'Hold a hand up to the camera' },
  denied: {
    ja: 'カメラの使用が許可されませんでした。ブラウザのサイト設定から許可できます。',
    en: "Camera access was blocked. You can allow it in your browser's site settings.",
  },
  noCamera: { ja: 'カメラが見つかりませんでした。', en: 'No camera was found.' },
  failed: {
    ja: '手のモデルを読み込めませんでした。ページを再読み込みして、もう一度お試しください。',
    en: "The hand model didn't load. Reload the page and try again.",
  },

  earlier: { ja: 'これまでの制作', en: 'Earlier projects' },
  made: { ja: '趣味の制作', en: 'Things I make for fun' },
  madeNav: { ja: '趣味の制作', en: 'Hobby projects' },
  readMore: { ja: '続きを読む', en: 'Read more' },
  showLess: { ja: '閉じる', en: 'Show less' },
  illustration: { ja: 'イラスト', en: 'Illustration' },
  fromData: { ja: '分析結果から', en: 'From the analysis' },
  dragToTurn: { ja: 'ドラッグで回転', en: 'Drag to turn' },
  photos: { ja: '写真', en: 'Photos' },
  paper: { ja: '論文', en: 'Paper' },
  screens: { ja: 'ゲーム画面', en: 'Screenshots' },
  video: { ja: '（動画）', en: ' (video)' },
  album: { ja: '写真と動画', en: 'Photos and videos' },
  previous: { ja: '前へ', en: 'Previous' },
  next: { ja: '次へ', en: 'Next' },
  close: { ja: '閉じる', en: 'Close' },
  resultsLabel: {
    ja: '学習に使っていない手話での正解率。5-way 1-shotは65.1%から69.3%、10-way 1-shotは52.9%から58.1%、10-way 5-shotは67.1%から76.1%に上がった',
    en: 'Accuracy on unseen signs: 5-way 1-shot rose from 65.1% to 69.3%, 10-way 1-shot from 52.9% to 58.1%, and 10-way 5-shot from 67.1% to 76.1%',
  },
  original: { ja: '元のエンコーダ', en: 'Original encoder' },
  finetuned: { ja: '追加学習後', en: 'Fine-tuned' },
  mapLabel: { ja: '住んだことのある国と、旅行した国の地図', en: "Map of the countries I've lived in and travelled to" },
  lived: { ja: '住んだ国', en: 'Lived' },
  heritage: { ja: 'ルーツ', en: 'Heritage' },
  travelled: { ja: '旅行', en: 'Travelled' },
} satisfies Record<string, Text>;
