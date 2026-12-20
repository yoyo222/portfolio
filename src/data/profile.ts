import { url, type Text } from '../i18n';

export interface Link {
  label: Text;
  href: string;
}

export interface Item {
  period: Text;
  title: Text;
  meta?: Text;
  body: Text[];
  stack?: string;
  links?: Link[];
  media?: { animated: string; still: string; width: number; height: number };
}

export interface Line {
  period: Text;
  title: Text;
  text?: Text;
}

const HANDY_REPO = 'https://github.com/yoyo222/handy-slr';

export const profile = {
  kanji: '田上陽太',
  romaji: 'Yota Taue',
  tagline: {
    ja: 'カメラの映像から人の動きを認識する技術を、研究・開発しています。',
    en: 'I research and build systems that recognize human motion from camera video.',
  } as Text,
  bio: [
    {
      ja: '慶應義塾大学 環境情報学部のGIGAプログラム（英語で学ぶ学位プログラム）で、コンピュータサイエンスとAIを学んでいます。2026年4月から中澤・大越研究室に所属し、手話認識の研究をしています。',
      en: "I study computer science and AI in the GIGA Program, an English-taught degree in Keio University's Faculty of Environment and Information Studies. Since April 2026 I've been in the Nakazawa and Okoshi Lab, working on sign language recognition.",
    },
    {
      ja: '休みの日は、テニスやゲームをしたり、旅行に出かけたりしています。',
      en: 'Outside of class I play tennis and video games, and travel when I can.',
    },
  ] as Text[],
  photo: url('/media/photo-placeholder.svg'),
  email: { user: 'yota.taue', domain: 'gmail.com' },
  // Links with an empty href are hidden until filled in.
  links: [
    { label: 'GitHub', href: 'https://github.com/yoyo222' },
    { label: 'AtCoder', href: '' },
    { label: 'LinkedIn', href: '' },
    { label: { ja: '履歴書（PDF）', en: 'CV (PDF)' }, href: '' },
  ] as Link[],
  updated: { ja: '2026年12月', en: 'December 2026' } as Text,
};

export const projects: Item[] = [
  {
    period: { ja: '2024年〜', en: '2024 –' },
    title: { ja: 'Handy：Webカメラで手話を認識するアプリ', en: 'Handy: sign language recognition from a webcam' },
    meta: { ja: 'Allen Leeと共同開発', en: 'With Allen Lee' },
    body: [
      {
        ja: '新しい手話を2回録画するだけで登録でき、Webカメラの映像からその場で認識するWebアプリです。MediaPipeで手の位置を取り出してエンコーダで特徴に変換し、登録した例と動的時間伸縮法（DTW）で照合するので、単語を増やしても再学習はいりません。',
        en: 'A web app that learns a new sign from two recordings and then recognizes it live from a webcam. MediaPipe finds the hands, an encoder turns them into features, and dynamic time warping (DTW) matches them against the recordings, so adding a sign needs no retraining.',
      },
      {
        ja: 'アプリはAllenと2人で作り、元のモデルはAllenが学習しました。2026年には、学習に使っていない手話で精度を測る評価を作り、手の検出に失敗したフレームの扱いなど、見つかった問題を一つずつ直しました。学習に使っていない手話を各5回登録し、10語から当てる評価では、正解率が67%から76%になりました。',
        en: 'Allen and I built the app together, and Allen trained the original model. In 2026 I built an evaluation on signs the model never saw in training and fixed the problems it showed one at a time, such as frames where hand detection fails. With five recordings per sign and ten unseen signs to choose from, accuracy went from 67% to 76%.',
      },
      {
        ja: 'アプリ甲子園2024のAI開発部門で、準優勝とモンスターラボ賞をいただきました。今は、単語ごとに区切られていない、連続した手話の認識に取り組んでいます。',
        en: "It won second place in the AI development category and the Monster Lab Prize at App Koshien 2024. I'm now working on continuous signing, where signs aren't separated into single words.",
      },
    ],
    stack: 'Python, PyTorch, MediaPipe, React, TypeScript, WebSocket',
    links: [
      { label: { ja: 'コード', en: 'Code' }, href: HANDY_REPO },
      { label: { ja: '技術レポート', en: 'Technical report' }, href: `${HANDY_REPO}/tree/main/research` },
    ],
    media: { animated: url('/media/handy-demo.webp'), still: url('/media/handy-demo.jpg'), width: 560, height: 315 },
  },
  {
    period: { ja: '2024〜2025年', en: '2024 – 2025' },
    title: { ja: 'GazeSwin：スマートフォン画面上の視線推定', en: 'GazeSwin: gaze estimation on a phone screen' },
    meta: 'Cambridge Center for International Research',
    body: [
      {
        ja: 'スマートフォンの前面カメラの画像から、画面のどこを見ているかを推定するモデルです。Swin TransformerにCBAM（チャネルと空間のアテンション）を組み合わせ、GazeCaptureで学習しました。データの前処理と学習のパイプラインを作りました。',
        en: 'A model that estimates where someone is looking on a phone screen from front-camera images. It combines a Swin Transformer with CBAM channel and spatial attention and is trained on GazeCapture. I built the preprocessing and training pipeline.',
      },
    ],
    stack: 'Python, PyTorch',
  },
  {
    period: '2024',
    title: { ja: 'AR歴史ビューア', en: 'AR Historical Viewer' },
    meta: {
      ja: '東京都主催ハッカソン（日本マイクロソフト共催）',
      en: 'Tokyo Metropolitan Government hackathon, co-hosted with Microsoft Japan',
    },
    body: [
      {
        ja: '写真から場所を認識し、生成AIで再現したその場所の昔の姿をARで重ねて表示するアプリです。4日間のハッカソンでチームの技術面をまとめ、Microsoft Azureのサービスと連携するReactのフロントエンドを作りました。審査員特別賞とMicrosoft賞をいただきました。',
        en: "Recognizes a place from a photo and overlays an AI-generated view of its past in AR. Over the four-day hackathon I led the team's technical work and built the React frontend on Microsoft Azure services. It received the Judges' Special Award and the Microsoft Award.",
      },
    ],
    stack: 'React, Microsoft Azure',
  },
  {
    period: { ja: '2023〜2025年', en: '2023 – 2025' },
    title: 'FIRST Robotics Competition',
    meta: { ja: 'Hibana Technology（技術リード）', en: 'Hibana Technology, technical lead' },
    body: [
      {
        ja: '高校生のチームが1シーズンで競技用ロボットを設計・製作する国際大会です。各車輪の向きと速度を個別に制御するスワーブドライブのプログラムを書き、配線と電装を担当しました。新しく入ったメンバーへの指導もしました。',
        en: 'An international competition where high school teams design and build a robot in one season. I programmed our swerve drive, which steers and drives each wheel independently, handled the wiring and electronics, and taught new members.',
      },
    ],
  },
  {
    period: '2024',
    title: 'AWS DeepRacer',
    meta: 'AWS DeepRacer Student League',
    body: [
      {
        ja: '強化学習で走る自動運転カーのモデルを、限られた学習時間の中で訓練する大会です。各コースをウェイポイントの座標に変換するツールを作り、それを使って速度と走行ラインの報酬関数を設計しました。参加者3,800人以上のうち世界100位以内に入り、AWS AI & ML Scholarshipを受けました。',
        en: 'A league for training self-driving model cars with reinforcement learning under a fixed training-time budget. I wrote a tool that turns each track into waypoints and used it to design reward functions for speed and racing line. I placed in the global top 100 of more than 3,800 students and received the AWS AI & ML Scholarship.',
      },
    ],
    stack: 'Python',
  },
];

export const experience: Line[] = [
  {
    period: { ja: '2026年4月〜', en: 'Apr 2026 –' },
    title: { ja: '慶應義塾大学 中澤・大越研究室', en: 'Nakazawa and Okoshi Lab, Keio University' },
    text: {
      ja: '少ない例から手話を認識する手法を研究しています。',
      en: 'Undergraduate research on recognizing sign language from a few examples.',
    },
  },
  {
    period: { ja: '2025年6月〜9月', en: 'Jun – Sep 2025' },
    title: { ja: 'Side International（ローカライズQA）', en: 'Localization QA, Side International' },
    text: {
      ja: 'ローカライズされたソフトウェアをテストし、翻訳・用語・画面表示の不具合をJiraで120件以上報告しました。新しいビルドの回帰テストも担当しました。',
      en: 'Tested localized software for translation, terminology and UI defects, filed over 120 bug reports in Jira, and ran regression tests on new builds.',
    },
  },
  {
    period: { ja: '2024年6月〜2025年1月', en: 'Jun 2024 – Jan 2025' },
    title: 'Cambridge Center for International Research',
    text: {
      ja: '研究プログラム（Cambridge Future Scholar）に参加し、ケンブリッジ大学のDr. Robail Yasrabの指導のもとでGazeSwinを開発しました。',
      en: 'Research program (Cambridge Future Scholar). Built GazeSwin under the supervision of Dr. Robail Yasrab, University of Cambridge.',
    },
  },
];

export const education: Line = {
  period: { ja: '在学中', en: 'Current' },
  title: {
    ja: '慶應義塾大学 環境情報学部 GIGAプログラム',
    en: 'Keio University, Faculty of Environment and Information Studies, GIGA Program',
  },
  text: { ja: '2029年9月 卒業予定', en: 'Expected to graduate in September 2029' },
};

export const awards: Line[] = [
  { period: '2025', title: { ja: '日本情報オリンピック（JOI）本選出場', en: 'Finalist, Japanese Olympiad in Informatics (JOI)' } },
  {
    period: '2024',
    title: {
      ja: 'AtCoder Junior League Summer アルゴリズム部門 高校生の部 17位',
      en: '17th, AtCoder Junior League Summer, algorithm division (high school)',
    },
  },
  {
    period: '2024',
    title: { ja: 'Yandex Cup Analytics ジュニアトラック 準決勝1位', en: '1st in the semifinal, Yandex Cup Analytics, junior track' },
  },
];

export const skills: { label: Text; items: Text }[] = [
  { label: { ja: 'プログラミング', en: 'Programming' }, items: 'Python, C++, TypeScript, JavaScript' },
  {
    label: { ja: '機械学習', en: 'Machine learning' },
    items: {
      ja: 'PyTorch、MediaPipe、少数例学習、DTW、Vision Transformer、強化学習',
      en: 'PyTorch, MediaPipe, few-shot learning, DTW, vision transformers, reinforcement learning',
    },
  },
  { label: { ja: 'Web・クラウド', en: 'Web and cloud' }, items: 'React, WebSocket, Git, AWS, Microsoft Azure' },
  { label: { ja: '競技プログラミング', en: 'Competitive programming' }, items: { ja: 'AtCoder 青', en: 'AtCoder Blue' } },
  {
    label: { ja: '語学', en: 'Languages' },
    items: {
      ja: '日本語・英語（母語）、ドイツ語（A2〜B1）、タイ語（日常会話）',
      en: 'Japanese and English (native), German (A2–B1), Thai (conversational)',
    },
  },
];
