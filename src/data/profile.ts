import { url, type Text } from '../i18n';

export interface Link {
  label: Text;
  href: string;
}

export interface Project {
  title: Text;
  period: string;
  context: Text;
  summary: Text;
  tags: string[];
  highlight?: Text;
  links?: Link[];
}

export interface Entry {
  role: Text;
  org: Text;
  period: Text;
  summary: Text;
}

const HANDY_REPO = 'https://github.com/yoyo222/handy-slr';

export const profile = {
  name: { en: 'Yota Taue', ja: 'Yota Taue' } as Text,
  tagline: {
    en: 'CS and AI undergraduate at Keio University SFC, building real-time computer vision systems.',
    ja: '慶應義塾大学SFCでCSとAIを学ぶ学部生。リアルタイムで動くコンピュータビジョンのシステムを作っています。',
  } as Text,
  bio: {
    en: "I study computer science and AI in Keio University's English-taught GIGA Program. Most of my work is vision on live camera input. Handy recognizes sign language from a webcam and learns a new sign from two recordings. Before that, I worked on estimating gaze on a phone screen from the front camera. I care most about the step from a model to something people can use: latency, failure cases, and evaluation I can trust.",
    ja: '慶應義塾大学 環境情報学部のGIGAプログラム（英語学位プログラム）で、コンピュータサイエンスとAIを学んでいます。主にカメラ映像をリアルタイムで扱うビジョンに取り組んでおり、Webカメラの映像から手話を認識し、2回の録画だけで新しい単語を覚えるアプリ「Handy」や、スマートフォンの前面カメラから画面上の視線を推定するモデルを開発してきました。特に関心があるのは、モデルを実際に使えるシステムにするまでの部分、つまり遅延、失敗ケース、そして信頼できる評価です。',
  } as Text,
  interests: {
    en: 'Computer vision · Human motion understanding · Few-shot learning · Accessibility',
    ja: 'コンピュータビジョン・人の動作理解・少数例学習・アクセシビリティ',
  } as Text,
  location: { en: 'Tokyo, Japan', ja: '東京' } as Text,
  email: { user: 'yota.taue', domain: 'gmail.com' },
  links: [{ label: 'GitHub', href: 'https://github.com/yoyo222' }] as Link[],
};

export const featured = {
  title: {
    en: 'Handy: real-time few-shot sign language recognition',
    ja: 'Handy：少数例から学ぶリアルタイム手話認識',
  } as Text,
  period: { en: '2024 – present', ja: '2024年 –' } as Text,
  collaborator: { name: 'Allen Lee', href: 'https://github.com/P0PCAT-012345' },
  media: { animated: url('/media/handy-demo.webp'), still: url('/media/handy-demo.jpg'), width: 560, height: 315 },
  summary: {
    en: 'A web app that learns a new sign from two recordings and recognizes it live from a webcam. MediaPipe hand landmarks go through a CNN + TCN encoder, and dynamic time warping matches the motion against your own examples, so adding a sign needs no retraining.',
    ja: '2回の録画だけで新しい手話を覚え、Webカメラの映像からリアルタイムで認識するWebアプリです。MediaPipeで取得した手のランドマークをCNN + TCNエンコーダで埋め込み、動的時間伸縮法（DTW）でユーザー自身の登録例と照合するため、単語を追加しても再学習は不要です。',
  } as Text,
  role: {
    en: 'Allen and I built the app together: a React client, a Python WebSocket server, and the original model, which Allen trained. In 2026 I built a class-disjoint few-shot benchmark on WLASL. It showed where the pipeline failed, and I fixed it one measured change at a time.',
    ja: 'ReactクライアントとPythonのWebSocketサーバーはAllenと共同で開発し、元のモデルはAllenが学習しました。2026年にはWLASLを用いて、学習に使っていないクラスで測る少数例評価を構築しました。そこで見つかった問題点を、効果を一つずつ測りながら改善しました。',
  } as Text,
  stats: [
    {
      value: '52.7%',
      from: '44.1%',
      label: {
        en: '5-way 1-shot accuracy after handling failed hand detections',
        ja: '手の検出失敗への対処後の5-way 1-shot精度',
      },
    },
    {
      value: '76.1%',
      from: '67.1%',
      label: {
        en: '10-way 5-shot accuracy on signs never seen in training',
        ja: '学習に含まれない手話での10-way 5-shot精度',
      },
    },
    {
      value: '23 ms',
      from: '108 ms',
      label: {
        en: 'matching time per query with 80 registered signs',
        ja: '80語を登録した状態での1回あたりの照合時間',
      },
    },
  ] as { value: string; from?: string; label: Text }[],
  award: {
    en: 'Runner-up (AI Development) and Monster Lab Prize, App Koshien 2024',
    ja: 'アプリ甲子園2024 AI開発部門 準優勝・モンスターラボ賞',
  } as Text,
  now: {
    en: 'Working on recognition in continuous signing, where isolated-sign accuracy stops carrying over.',
    ja: '単語単位の精度がそのままでは通用しない、連続した手話の認識に取り組んでいます。',
  } as Text,
  tags: ['PyTorch', 'MediaPipe', 'DTW', 'React', 'TypeScript', 'WebSocket'],
  links: [
    { label: { en: 'Code', ja: 'コード' }, href: HANDY_REPO },
    { label: { en: 'Technical report', ja: '技術レポート' }, href: `${HANDY_REPO}/tree/main/research` },
  ] as Link[],
};

export const projects: Project[] = [
  {
    title: { en: 'GazeSwin: gaze estimation on mobile screens', ja: 'GazeSwin：スマートフォン画面上の視線推定' },
    period: '2024 – 2025',
    context: {
      en: 'Cambridge Center for International Research',
      ja: 'Cambridge Center for International Research',
    },
    summary: {
      en: 'Estimates where a user is looking on a phone screen from front-camera images. A Swin Transformer backbone with CBAM channel and spatial attention, trained on GazeCapture. I built the preprocessing and training pipeline, supervised by Dr. Robail Yasrab (University of Cambridge).',
      ja: 'スマートフォンの前面カメラ画像から、画面上のどこを見ているかを推定するモデルです。Swin TransformerにCBAM（チャネル・空間アテンション）を組み合わせ、GazeCaptureで学習しました。前処理と学習パイプラインを構築しました（指導：Dr. Robail Yasrab, University of Cambridge）。',
    },
    tags: ['PyTorch', 'Swin Transformer', 'CBAM', 'GazeCapture'],
  },
  {
    title: { en: 'AR Historical Viewer', ja: 'AR歴史ビューア' },
    period: '2024',
    context: { en: 'Hackathon project, technical lead', ja: 'ハッカソン作品・技術リード' },
    summary: {
      en: "Recognizes a place from a photo and overlays an AI-generated view of its past in AR. I led technical development and built the React frontend on Microsoft Azure services. The full photo-to-AR flow worked within four days.",
      ja: '写真から場所を認識し、生成AIで再現したその場所の過去の姿をARで重ねて表示するアプリです。技術開発を主導し、Microsoft Azureと連携するReactフロントエンドを構築しました。写真からAR表示までの一連の流れを4日間で完成させました。',
    },
    tags: ['React', 'Azure', 'AR', 'Generative AI'],
  },
  {
    title: { en: 'FIRST Robotics Competition', ja: 'FIRST Robotics Competition' },
    period: '2023 – 2025',
    context: { en: 'Hibana Technology, technical lead', ja: 'Hibana Technology・テクニカルリード' },
    summary: {
      en: 'Programmed a swerve drive that turns driver input into wheel speed and steering angle for each module. I handled all wiring and electronics and trained new members. The team raised over $10,000 through crowdfunding and sponsors and built the robot in partnership with the University of Tokyo.',
      ja: 'ドライバーの入力を各モジュールの車輪速度と操舵角に変換するスワーブドライブをプログラミングしました。配線と電装をすべて担当し、新メンバーの育成も行いました。チームはクラウドファンディングとスポンサーで1万ドル以上を集め、東京大学との連携のもとでロボットを製作しました。',
    },
    highlight: { en: '$10,000+ raised', ja: '1万ドル以上の資金を調達' },
    tags: ['Robotics', 'Swerve drive', 'Embedded'],
  },
  {
    title: { en: 'AWS DeepRacer agent', ja: 'AWS DeepRacer 強化学習エージェント' },
    period: '2024',
    context: { en: 'AWS DeepRacer Student League', ja: 'AWS DeepRacer Student League' },
    summary: {
      en: 'Trained reinforcement learning agents for a monthly global racing league under strict training-time limits. I wrote reward functions that shape speed and racing line, and built my own tools that turn each track into waypoints and geometry for reward design.',
      ja: '毎月開催される世界規模の自動運転レースで、限られた学習時間の中で強化学習モデルを訓練しました。速度と走行ラインを調整する報酬関数を設計し、各コースをウェイポイントと形状データに変換する独自ツールを作って報酬設計に活用しました。',
    },
    highlight: { en: 'Global top 100 of 3,800+', ja: '3,800人以上中 世界トップ100' },
    tags: ['Python', 'Reinforcement learning', 'AWS'],
  },
];

export const experience: Entry[] = [
  {
    role: { en: 'Undergraduate Researcher', ja: '学部生リサーチャー' },
    org: { en: 'Nakazawa and Okoshi Lab, Keio University', ja: '慶應義塾大学 中澤・大越研究室' },
    period: { en: 'Apr 2026 – present', ja: '2026年4月 –' },
    summary: {
      en: 'Few-shot sign language recognition: evaluation, matching and calibration for Handy, now extended to continuous signing.',
      ja: '少数例による手話認識の研究。Handyの評価、照合、閾値の較正に取り組み、現在は連続手話へ発展させています。',
    },
  },
  {
    role: { en: 'Localization QA Analyst', ja: 'ローカライズQA' },
    org: 'Side International',
    period: { en: 'Jun – Sep 2025', ja: '2025年6月 – 9月' },
    summary: {
      en: 'Tested localized builds for translation accuracy, terminology and UI defects. Wrote 120+ bug reports in Jira and ran regression passes on new builds.',
      ja: 'ローカライズ版ビルドの翻訳精度、用語の一貫性、UIの不具合を検証しました。Jiraで120件以上のバグを報告し、新しいビルドの回帰テストも担当しました。',
    },
  },
  {
    role: { en: 'Cambridge Future Scholar', ja: 'Cambridge Future Scholar' },
    org: 'Cambridge Center for International Research',
    period: { en: 'Jun 2024 – Jan 2025', ja: '2024年6月 – 2025年1月' },
    summary: {
      en: 'Selective research program (13% acceptance). Developed GazeSwin, described above.',
      ja: '採択率13%の研究プログラム。上記のGazeSwinを開発しました。',
    },
  },
];

export const education: Entry = {
  role: {
    en: 'B.A. in Environment and Information Studies, GIGA Program (English-taught)',
    ja: '環境情報学部 GIGAプログラム（英語学位プログラム）',
  },
  org: { en: 'Keio University, Shonan Fujisawa Campus', ja: '慶應義塾大学 湘南藤沢キャンパス' },
  period: { en: 'Expected Sep 2029', ja: '2029年9月 卒業予定' },
  summary: { en: 'Computer science and AI focus. GPA 3.87 / 4.0.', ja: 'コンピュータサイエンスとAIを専攻。GPA 3.87 / 4.0' },
};

export const awards: { year: string; text: Text }[] = [
  {
    year: '2025',
    text: { en: 'National Finalist, Japanese Olympiad in Informatics (JOI)', ja: '日本情報オリンピック（JOI）本選出場' },
  },
  {
    year: '2024',
    text: {
      en: 'Runner-up (AI Development) and Monster Lab Prize, App Koshien, for Handy',
      ja: 'アプリ甲子園 AI開発部門 準優勝・モンスターラボ賞（Handy）',
    },
  },
  {
    year: '2024',
    text: {
      en: "Judges' Special Award and Microsoft Award, Tokyo Metropolitan Hackathon, co-hosted with Microsoft Japan",
      ja: '東京都主催ハッカソン（日本マイクロソフト共催）審査員特別賞・Microsoft賞',
    },
  },
  {
    year: '2024',
    text: {
      en: 'Global top 100 of 3,800+ and AWS AI & ML Scholarship, AWS DeepRacer Student League',
      ja: 'AWS DeepRacer Student League 世界トップ100（3,800人以上中）・AWS AI & ML Scholarship',
    },
  },
  {
    year: '2024',
    text: {
      en: '17th nationally (high school division), AtCoder Junior League Summer, Algorithm Division',
      ja: 'AtCoder Junior League Summer アルゴリズム部門 高校生の部 全国17位',
    },
  },
  {
    year: '2024',
    text: { en: '1st place in semi-final, Yandex Cup Analytics, Junior Track', ja: 'Yandex Cup Analytics ジュニアトラック 準決勝1位' },
  },
];

export const skills: { label: Text; items: Text }[] = [
  { label: { en: 'Programming', ja: 'プログラミング' }, items: 'Python, C++, TypeScript / JavaScript, HTML / CSS' },
  {
    label: { en: 'Machine learning', ja: '機械学習' },
    items: {
      en: 'PyTorch, MediaPipe, few-shot and metric learning, DTW alignment, vision transformers, reinforcement learning',
      ja: 'PyTorch、MediaPipe、少数例学習・距離学習、DTWによる系列整列、Vision Transformer、強化学習',
    },
  },
  { label: { en: 'Tools', ja: 'ツール' }, items: 'React, WebSockets, Git, AWS, Microsoft Azure' },
  {
    label: { en: 'Competitive programming', ja: '競技プログラミング' },
    items: { en: 'AtCoder Blue (top 5% of rated users)', ja: 'AtCoder 青（レーティング保持者の上位5%）' },
  },
  {
    label: { en: 'Languages', ja: '言語' },
    items: {
      en: 'Japanese (native), English (native), German (A2–B1), Thai (conversational)',
      ja: '日本語（ネイティブ）、英語（ネイティブ）、ドイツ語（A2–B1）、タイ語（日常会話）',
    },
  },
];
