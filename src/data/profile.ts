import { url, type Text } from '../i18n';

export interface Link {
  label: Text;
  href: Text;
  /** Leave the link out of the hero; it still appears under Contact. */
  minor?: boolean;
}

export type Figure = 'results' | 'handy' | 'pipeline';

/** A part of the "Read more" text, optionally with a small heading. */
export interface Detail {
  heading?: Text;
  text: Text;
}

export interface Project {
  id: string;
  period: Text;
  title: Text;
  role: Text;
  lead: Text;
  /** Shown under the lead. Keep it short; longer text goes in `more`. */
  body?: Text[];
  /** Hidden behind "Read more". */
  more?: Detail[];
  /** Marks unfinished work; such entries have no figure. */
  status?: Text;
  /** One line about recognition, shown under the description. */
  award?: Text;
  stack?: string;
  links?: Link[];
  figure?: Figure;
  caption?: Text;
}

/** One photo, video or image in an album. Paths are already prefixed with the base. */
export interface Media {
  src: Text;
  /** A smaller image for the preview; for a video, its poster frame. */
  thumb?: Text;
  video?: boolean;
  alt: Text;
  caption: Text;
}

/** The 3D drawings on the cards, one per scene in src/scripts/scenes/. */
export type Scene = 'city' | 'track';

/** A card's picture: a 3D drawing, or some of its own media laid out in the frame. */
export type EntryFigure =
  | {
      scene: Scene;
      /** What the drawing shows, for screen readers. */
      alt: Text;
      caption: Text;
      /** Drawn from real data rather than as an illustration. */
      data?: boolean;
    }
  | {
      /** Items of `media` shown, by position; `focus` is the part of the picture kept when it is cropped. */
      shots: (number | { at: number; focus?: string })[];
      kind: 'photos' | 'prints' | 'paper' | 'screens';
      caption: Text;
    };

/** A card in "Earlier projects" and "Things I make for fun". */
export interface Entry {
  id: string;
  period?: Text;
  title: Text;
  role?: Text;
  text: Text;
  more?: Detail[];
  award?: Text;
  links?: Link[];
  figure: EntryFigure;
  /** Photos, videos or figures, opened from a button on the card. */
  media?: Media[];
  /** The button's label; the count is added after it. */
  mediaLabel?: Text;
}

/** A place on the About map; lon/lat only position the dot. */
export interface Place {
  name: Text;
  lon: number;
  lat: number;
  /** Shown next to the name, e.g. '2010–2014'. Empty until filled in. */
  years?: string;
  /** Where the label sits relative to the dot. */
  side?: 'left' | 'right' | 'above' | 'below';
}

export interface Line {
  period: Text;
  title: Text;
  /** A second line under the title, e.g. the university under a degree. */
  sub?: Text;
  text?: Text;
}

const HANDY_REPO = 'https://github.com/yoyo222/handy-slr';
/** The last commit that contains research/; it is no longer on main. */
const HANDY_RESEARCH = `${HANDY_REPO}/tree/b4af88d58157c7c200d63eac7d985379563e69a6/research`;
const SITE_REPO = 'https://github.com/yoyo222/portfolio';

export const profile = {
  name: 'Yota Taue',
  greeting: "Hi, I'm Yota.",
  tagline: {
    ja: '慶應義塾大学でコンピュータサイエンスとAIを学びながら、中澤・大越研究室で手話認識を研究しています。カメラの映像から人の動きを読み取る技術に興味があります。',
    en: "I'm a student at Keio University studying computer science and AI, and I research sign language recognition in the Nakazawa and Okoshi Lab. I'm most interested in computer vision that works with people: hands, faces and movement.",
  } as Text,
  /** The short profile in the hero. */
  summary: [
    {
      label: { ja: '大学', en: 'Degree' },
      text: {
        ja: '慶應義塾大学 環境情報学部（2029年9月卒業予定）',
        en: 'B.A. in Environment and Information Studies, Keio University (graduating 2029)',
      },
    },
    {
      label: { ja: '研究', en: 'Research' },
      text: { ja: '手話認識（Few-shot学習、連続手話）', en: 'Sign language recognition from few examples' },
    },
    {
      label: { ja: '住んだ国', en: 'Lived in' },
      text: { ja: '日本、シンガポール、インド、ドイツ', en: 'Japan, Singapore, India, Germany' },
    },
    {
      label: { ja: '言語', en: 'Languages' },
      text: { ja: '日本語・英語（ネイティブ）、ドイツ語、タイ語', en: 'Japanese and English (native), German, Thai' },
    },
  ] as { label: Text; text: Text }[],
  bio: [
    {
      ja: '日本、シンガポール、インド、ドイツで暮らしてきました。タイにもルーツがあります。日本語と英語で育ち、今はドイツ語とタイ語を勉強しています。',
      en: "I've lived in Japan, Singapore, India and Germany, and I have Thai heritage. I grew up speaking Japanese and English, and I'm learning German and Thai.",
    },
    {
      ja: '研究以外では、テニスやゲーム、旅行が好きです。キーボードや小さなゲームなど、ものを作るのも好きです。',
      en: 'Outside of research, I like tennis, video games and travelling. I also like building things, like my own macropad and small games.',
    },
  ] as Text[],
  facts: [
    {
      label: { ja: '語学', en: 'Languages' },
      text: {
        ja: '日本語・英語（ネイティブ。TOEFL iBT 119、IELTS 8.5）、ドイツ語（A2〜B1）、タイ語（日常会話）',
        en: 'Japanese and English (native; TOEFL iBT 119, IELTS 8.5), German (A2–B1), Thai (conversational)',
      },
    },
    { label: { ja: '趣味', en: 'Interests' }, text: { ja: 'テニス、ゲーム、旅行', en: 'Tennis, video games, travel' } },
    {
      label: { ja: '課外活動', en: 'Outside class' },
      text: {
        ja: 'NPOの翻訳ボランティアを中心に活動しています。タイの児童養護施設での寮づくりや、国内の農家での農作業も手伝いました。模擬国連のHarvard Model United Nationsにも参加しました。',
        en: "I volunteer, mostly translating for nonprofits. I've also helped build dormitories at a children's home in Thailand, worked on farms in rural Japan, and been a delegate at Harvard Model United Nations.",
      },
    },
  ] as { label: Text; text: Text }[],
  email: { user: 'yota.taue', domain: 'gmail.com' },
  // Links with an empty href are hidden until filled in.
  links: [
    { label: 'GitHub', href: 'https://github.com/yoyo222' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/yota-taue-5928232a5/' },
    { label: 'CV (PDF)', href: { ja: url('/papers/yota-taue-cv-ja.pdf'), en: url('/papers/yota-taue-cv.pdf') } },
    { label: 'AtCoder', href: 'https://atcoder.jp/users/Cuyos1902', minor: true },
  ] as Link[],
  updated: { ja: '2026年12月', en: 'December 2026' } as Text,
};

export const projects: Project[] = [
  {
    id: 'continuous',
    period: { ja: '2026年10月〜', en: 'Oct 2026 – now' },
    status: { ja: '進行中', en: 'In progress' },
    title: { ja: '連続手話からのFew-shot単語検出', en: 'Few-shot sign spotting in continuous signing' },
    role: { ja: '中澤・大越研究室（学部研究）', en: 'Undergraduate research, Nakazawa and Okoshi Lab' },
    lead: {
      ja: '実際の会話では、手話は区切りなく続きます。1〜2回録画しただけの単語を、その流れの中からリアルタイムで見つける方法を研究しています。',
      en: "When people actually sign, the signs run together with no pauses. I'm working on spotting specific signs in that stream, in real time, from only one or two recordings of each.",
    },
    body: [
      {
        ja: '以前の手法（下のプロジェクト）は、1本の動画に単語が1つだけ入っている前提でした。単語の始まりと終わりが分からず、区切りをまたぐ単語は見逃してしまいます。この問題を解決するのが今のテーマです。',
        en: "My earlier recognizer (the next project) expects one sign per clip. It doesn't know where a sign starts or ends, and it misses signs that fall across two windows. That's the problem I'm trying to solve now.",
      },
      {
        ja: 'まだ途中の段階なので、結果は後日掲載します。',
        en: "It's still early, so I'll add results later.",
      },
    ],
    figure: 'pipeline',
    caption: {
      ja: '目指しているシステムの全体像。録画した1〜2本の動画を覚えておき、入力された手話と1フレームずつ比べます。登録していない手話には反応しないようにします。',
      en: 'What the system should do: remember signs from one or two clips, compare live signing with them frame by frame, and stay silent for signs it doesn’t know.',
    },
  },
  {
    id: 'research',
    period: { ja: '2026年4月〜9月', en: 'Apr – Sep 2026' },
    title: { ja: '骨格特徴点を用いたFew-shot手話認識', en: 'Few-shot sign recognition from pose landmarks' },
    role: { ja: '中澤・大越研究室（学部研究）', en: 'Undergraduate research, Nakazawa and Okoshi Lab' },
    lead: {
      ja: '学習していない手話を、数本の録画だけでどこまで認識できるかを調べました。MediaPipeで取り出した手の特徴点をDTW（動的時間伸縮法）で照合し、WLASLデータセットで評価しています。',
      en: 'I wanted to know how well a model can recognize signs it was never trained on, given only a few recordings of each. I tested this on the WLASL dataset, matching hand landmarks with dynamic time warping (DTW).',
    },
    body: [
      {
        ja: '途中で見つかった問題を直した結果、未学習の手話の正解率は67.1%から76.1%に上がりました（10語、各5本の録画の場合）。',
        en: 'After I fixed the problems I found along the way, accuracy on unseen signs went from 67.1% to 76.1% (10 signs, 5 recordings each).',
      },
    ],
    more: [
      {
        heading: { ja: '評価方法', en: 'Setup' },
        text: {
          ja: '録画が10本以上ある85語を使い、45語を学習用、40語を評価用に分けました（重複なし）。N語をK本ずつ見せて、新しい録画がどの語かを当てるテストを1,000回繰り返し、その平均をとっています。',
          en: 'I used the 85 WLASL signs with at least 10 recordings: 45 for training and 40 for testing, with no overlap. In each test, the model gets K recordings of each of N signs and has to classify new ones. The numbers are averages over 1,000 tests.',
        },
      },
      {
        heading: { ja: '分かったこと', en: 'What I found' },
        text: {
          ja: 'MediaPipeは38%のフレームで手を見失っていました。そこがゼロで埋められていたため、どの手話とも一致しやすい姿勢になっていました。また、評価用40語のうち29語が以前の追加学習に使われていたと分かったので、追加学習したモデルは残りの11語だけで比べています。さらに、追加学習では損失が下がっているのに、正解率は53%から22%に落ちていました。',
          en: 'MediaPipe lost the hands in 38% of frames. Those frames were filled with zeros, and the resulting pose matched almost any sign. I also noticed that 29 of the 40 test signs had been used in earlier fine-tuning, so I compare fine-tuned models only on the other 11. And during fine-tuning, the loss kept going down while accuracy dropped from 53% to 22%.',
        },
      },
      {
        heading: { ja: '改善したこと', en: 'What I changed' },
        text: {
          ja: '手を見失ったときは直前の姿勢を最大5フレーム保つようにし、正解率が5〜9ポイント上がりました。損失だけが下がっていたのは、モデルが埋め込み全体を縮めていたためです。埋め込みを正規化すると、Soft-DTWによる追加学習が3つの設定すべてで効くようになりました。Soft-DTWの計算もGPUでまとめて行うようにして、1エポックの学習時間を51分から67秒に短縮しました。',
          en: 'When the hands are lost, I now keep the last pose for up to five frames, which added 5 to 9 points. The loss was going down only because the model was shrinking its embeddings. Normalizing them fixed that, and fine-tuning with Soft-DTW then helped in all three settings. I also batched Soft-DTW on the GPU, which cut an epoch from 51 minutes to 67 seconds.',
        },
      },
      {
        heading: { ja: '限界', en: 'Limitations' },
        text: {
          ja: '比較に使えたのは11語だけで、学習と評価に同じ人の映像が含まれています。学習のシードも1つだけです。連続した手話にはまだ対応できておらず、現在取り組んでいます。',
          en: "Eleven signs is a small test set, the same people appear in the training and test videos, and I trained with only one seed. It also doesn't work on continuous signing, which is what I'm working on now.",
        },
      },
    ],
    stack: 'Python, PyTorch, MediaPipe, NumPy',
    links: [
      { label: { ja: '技術レポート', en: 'Technical report' }, href: HANDY_RESEARCH },
      { label: { ja: 'コード', en: 'Code' }, href: `${HANDY_RESEARCH}/experiments` },
    ],
    figure: 'results',
    caption: {
      ja: '学習していない手話の正解率。灰色が元のエンコーダ、青が追加学習後です。',
      en: 'Accuracy on signs the model never trained on. Gray is the original encoder, blue is after fine-tuning.',
    },
  },
  {
    id: 'handy',
    period: { ja: '2024年〜', en: '2024 – now' },
    title: 'Handy',
    role: { ja: 'Allen Leeと共同開発', en: 'Built with Allen Lee' },
    lead: {
      ja: '手話を2回録画するだけで覚えて、Webカメラの映像からその場で認識するWebアプリです。Allen Leeと2人で、アプリ甲子園2024に向けて作りました。',
      en: 'You teach it a sign by recording it twice, and it recognizes that sign live from your webcam. Allen Lee and I built it for App Koshien 2024.',
    },
    more: [
      {
        heading: { ja: '仕組み', en: 'How it works' },
        text: {
          ja: 'ReactのアプリからWebSocketで、Webカメラの映像をPythonのサーバーに送ります。サーバーではMediaPipeで手を見つけ、その動きをエンコーダで特徴ベクトルに変換し、録画した手話とDTWで照合します。そのため、単語を増やしても再学習は要りません。',
          en: 'The React app sends webcam frames to a Python server over WebSocket. The server finds your hands with MediaPipe, turns their motion into feature vectors, and compares those with your recordings using DTW. That’s why adding a sign needs no retraining.',
        },
      },
      {
        heading: { ja: 'モデル', en: 'The model' },
        text: {
          ja: 'メタ学習の考え方を使い、単語そのものではなく、手話どうしの比べ方を学習しています。CNNとTCNのエンコーダが手の動きを埋め込みに変換するので、録画が2本あれば新しい単語を認識できます。判定のしきい値は、ユーザー自身の録画から自動で決まります。',
          en: "It uses meta-learning: instead of memorizing a fixed set of words, the model learns how to compare signs. A CNN + TCN encoder turns hand motion into embeddings, so two recordings are enough for a new sign. The match threshold is set automatically from each user's own recordings.",
        },
      },
    ],
    award: {
      ja: 'アプリ甲子園2024 AI開発部門 準優勝、モンスターラボ賞',
      en: 'Runner-up in AI development and Monster Lab Prize, App Koshien 2024',
    },
    stack: 'Python, PyTorch, MediaPipe, React, TypeScript, WebSocket',
    links: [{ label: { ja: 'コード', en: 'Code' }, href: HANDY_REPO }],
    figure: 'handy',
    caption: {
      ja: '新しい手話を2回録画して、その場で認識しているところ。',
      en: 'Teaching Handy a new sign, then using it live.',
    },
  },
];

const media = (path: string) => url(`/media/${path}`);
const PAPER = url('/papers/gazeswin.pdf');

export const earlier: Entry[] = [
  {
    id: 'gazeswin',
    period: { ja: '2024〜2025年', en: '2024 – 2025' },
    title: 'GazeSwin',
    role: { ja: 'Cambridge Center for International Research（CCIR）', en: 'Cambridge Center for International Research (CCIR)' },
    text: {
      ja: 'スマートフォンの前面カメラの画像から、画面のどこを見ているかを推定するモデルです。Swin TransformerとCBAMを使い、学習に含まれない人での平均誤差は2.33 cmでした。',
      en: "A model that estimates where you're looking on a phone screen from the front camera, using Swin Transformers with CBAM attention. Its average error on people it had never seen was 2.33 cm.",
    },
    more: [
      {
        text: {
          ja: '入力はiTrackerと同じで、両目と顔の画像、画像内での顔の位置です。畳み込み層をSwin TransformerとCBAMに置き換え、前処理から学習までのコードを書きました。学習にはGazeCaptureの約39万フレームを使い、人物ごとに分割しています。Dr. Robail Yasrabにご指導いただきました。',
          en: "The inputs are the same as iTracker's: both eyes, the face, and where the face is in the frame. I replaced the convolutional layers with Swin Transformer blocks and CBAM, wrote the preprocessing and training code, and trained it on about 390,000 GazeCapture frames, split by person. Dr. Robail Yasrab advised me.",
        },
      },
      {
        text: {
          ja: '2026年に、論文を2ページに書き直しました。元の論文では他のモデルとも比較していましたが、その学習条件を今は確認できないため、自分のモデルの結果だけを載せています。',
          en: "In 2026 I rewrote the paper as a short two-page version. The original compared it with other models, but I can no longer check how those were trained, so the new version only reports my own model's results.",
        },
      },
    ],
    links: [{ label: { ja: '論文（PDF、2026年改訂）', en: 'Paper (PDF, revised 2026)' }, href: PAPER }],
    figure: {
      shots: [0, 1],
      kind: 'paper',
      caption: {
        ja: '2026年に書き直した2ページの論文。',
        en: 'The two-page paper, rewritten in 2026.',
      },
    },
    mediaLabel: { ja: '論文のページ', en: 'Paper pages' },
    media: [
      {
        src: media('gazeswin/page1.webp'),
        thumb: media('gazeswin/page1-sm.webp'),
        alt: { ja: 'GazeSwin論文の1ページ目', en: 'Page 1 of the GazeSwin paper' },
        caption: {
          ja: '1ページ目：課題とモデル。iTrackerの入力はそのままに、特徴抽出をSwin TransformerとCBAMに置き換えています。',
          en: "Page 1: the task and the model, which keeps iTracker's inputs and replaces its feature extractors with Swin Transformers and CBAM.",
        },
      },
      {
        src: media('gazeswin/page2.webp'),
        thumb: media('gazeswin/page2-sm.webp'),
        alt: { ja: 'GazeSwin論文の2ページ目', en: 'Page 2 of the GazeSwin paper' },
        caption: {
          ja: '2ページ目：テストデータでの誤差（端末別の結果を含む）と限界。',
          en: 'Page 2: errors on the test set, including by device, and the limitations.',
        },
      },
    ],
  },
  {
    id: 'ar-viewer',
    period: '2024',
    title: { ja: 'AR歴史ビューア', en: 'AR Historical Viewer' },
    role: { ja: '東京都・日本マイクロソフト主催のハッカソン', en: 'Tokyo Metropolitan Government and Microsoft Japan hackathon' },
    text: {
      ja: '4日間のハッカソンで、チームで作ったスマートフォンアプリです。撮った写真をもとに、その場所の昔の風景を画像生成モデルが描きます。技術面のリーダーを務めました。',
      en: 'A phone app my team built in a four-day hackathon. You take a photo of a place, and an image model imagines how it might have looked long ago. I led the technical side.',
    },
    more: [
      {
        text: {
          ja: 'Reactでフロントエンドを作りました。カメラ画面、生成した画像のアルバムと地図、three.jsの3D表示があります。写真はHugging FaceのAPIを通してStable Diffusion XLに送っています。',
          en: 'I built the React frontend: the camera, an album and map of the generated images, and a 3D AR view in three.js. Photos go to Stable Diffusion XL through the Hugging Face API.',
        },
      },
    ],
    award: { ja: '審査員特別賞、Microsoft賞', en: "Judges' Special Award and Microsoft Award" },
    figure: {
      scene: 'city',
      alt: {
        ja: '回転する街区の模型と、その前のスマートフォン。画面には同じ場所の昔の町並みが映っている',
        en: 'A turning model of a city block, with a phone in front showing the same block as an old town',
      },
      caption: {
        ja: 'アプリのイメージ。スマートフォンに、同じ場所の昔の姿が映ります。',
        en: 'The idea: your phone shows the same street as it might have looked long ago.',
      },
    },
  },
  {
    id: 'frc',
    period: { ja: '2023〜2025年', en: '2023 – 2025' },
    title: 'FIRST Robotics Competition',
    role: { ja: 'Hibana Technology（共同創設者、技術リード）', en: 'Hibana Technology, co-founder and technical lead' },
    text: {
      ja: '高校時代に仲間とロボットチームを立ち上げ、技術リーダーを務めました。100万円以上の活動資金を集め、2024年にハワイ地区大会（Hawaii Regional）に出場しました。',
      en: 'I co-founded a robotics team in high school and led the technical side. We raised over ¥1 million and competed at the Hawaii Regional in 2024.',
    },
    more: [
      {
        text: {
          ja: '4つの車輪がそれぞれ向きを変える、スワーブドライブのプログラムを書きました。ロボットは回転しながら、どの方向にも動けます。配線などの電装も担当し、後輩にも教えました。',
          en: 'I wrote the code for the swerve drive, where each of the four wheels steers on its own, so the robot can move in any direction while turning. I also did the wiring and electronics, and taught both to newer members.',
        },
      },
      { text: { ja: 'チームは今も活動しています。', en: 'The team is still going.' } },
    ],
    figure: {
      shots: [1, { at: 0, focus: '50% 55%' }, { at: 2, focus: '50% 78%' }],
      kind: 'prints',
      caption: {
        ja: '作業台での配線、完成したロボット、スワーブドライブの車体。',
        en: 'Wiring on the workbench, the finished robot, and the swerve drive chassis.',
      },
    },
    mediaLabel: { ja: '写真・動画', en: 'Photos and videos' },
    media: [
      {
        src: media('frc/robot.mp4'),
        thumb: media('frc/robot-poster.webp'),
        video: true,
        alt: { ja: 'リングを取り込むロボット', en: 'The robot taking in a ring' },
        caption: {
          ja: '完成したロボットのテスト。リングを取り込み、上まで持ち上げています。',
          en: 'Testing the finished robot: it takes in a ring and lifts it to the top.',
        },
      },
      {
        src: media('frc/electronics.webp'),
        thumb: media('frc/electronics-sm.webp'),
        alt: { ja: '作業台の上の電装部品', en: 'Electronics on the workbench' },
        caption: { ja: '作業台での配線作業。', en: 'Wiring on the workbench.' },
      },
      {
        src: media('frc/drive-test.mp4'),
        thumb: media('frc/drive-test-poster.webp'),
        video: true,
        alt: { ja: 'スワーブドライブの走行テスト', en: 'Testing the swerve drive' },
        caption: {
          ja: 'ロボット本体を組む前の、スワーブドライブの走行テスト。4つのモジュールが個別に向きを変えるため、走りながら車体を回転させられます。',
          en: 'Testing the swerve drive before the rest of the robot was built. Each of the four modules steers on its own, so the chassis can spin while it drives.',
        },
      },
      {
        src: media('frc/arena.webp'),
        thumb: media('frc/arena-sm.webp'),
        alt: { ja: '大会会場の観客席とフィールド', en: 'The stands and field at a competition' },
        caption: { ja: '大会会場のチーム席から。', en: "At a competition, from the team's seats." },
      },
      {
        src: media('frc/field.webp'),
        thumb: media('frc/field-sm.webp'),
        alt: { ja: '大会のフィールド', en: 'The competition field' },
        caption: { ja: '試合の合間のフィールド。', en: 'The field between matches.' },
      },
    ],
  },
  {
    id: 'deepracer',
    period: '2024',
    title: 'AWS DeepRacer',
    role: 'AWS DeepRacer Student League',
    text: {
      ja: 'AWSが毎月開く自動運転レースに参加し、強化学習でモデルを訓練しました。オープンソースのツールで走行ラインを計算し、コースごとに自分で分析を加えて、それをもとに報酬関数を作りました。',
      en: "I trained reinforcement learning models for AWS's monthly autonomous racing league. I computed racing lines with an open-source tool, added my own analysis of each track, and wrote the reward functions around that.",
    },
    more: [
      {
        text: {
          ja: 'K1999は、コースの幅をいっぱいに使って、なるべく緩やかに曲がるラインを求めるアルゴリズムです。そのラインの曲がり具合から、各地点で出せる速度、ブレーキが必要な場所、おおよそのラップタイムを見積もりました。',
          en: 'K1999 is an algorithm that finds a line taking each corner as wide as the track allows. From how sharply that line bends, I estimated how fast the car can go at each point, where it has to brake, and a rough lap time.',
        },
      },
      {
        text: {
          ja: '次に、ラインに必要なステアリング角と速度をk-meansでまとめ、コースに合った少数の行動からモデルが選べるようにしました。走行ラインの計算には、Christopher Thompson氏のK1999実装（MITライセンス）を使っています。',
          en: "Then I grouped the steering angles and speeds the line needs with k-means, so the model chooses from a few actions that suit the track. The racing lines come from Christopher Thompson's K1999 code (MIT license).",
        },
      },
    ],
    award: {
      ja: '参加者3,800人以上のうち世界100位以内、AWS AI & ML Scholarship',
      en: 'Top 100 worldwide out of more than 3,800 students, and the AWS AI & ML Scholarship',
    },
    links: [{ label: { ja: '分析のコード', en: 'Analysis code' }, href: `${SITE_REPO}/blob/main/tools/deepracer.py` }],
    figure: {
      scene: 'track',
      data: true,
      alt: {
        ja: 'Thunder Hill Proのコースと走行ライン。ラインの高さと色が推定速度を表す',
        en: 'The Thunder Hill Pro track and race line; the height and color of the band show estimated speed',
      },
      caption: {
        ja: 'Thunder Hill Proの走行ライン。帯の高さと色が、推定した速度を表しています。',
        en: 'The racing line for Thunder Hill Pro. Height and color show the estimated speed.',
      },
    },
    mediaLabel: { ja: '分析の図', en: 'Analysis figures' },
    media: [
      {
        src: { ja: media('deepracer/thunder_hill_pro.ja.svg'), en: media('deepracer/thunder_hill_pro.en.svg') },
        alt: { ja: 'Thunder Hill Proの走行ラインの分析', en: 'Analysis of the Thunder Hill Pro race line' },
        caption: {
          ja: 'Thunder Hill Pro（2024年3月に計算した走行ライン）の分析。左：推定速度で色分けしたラインとコーナー。右上：距離ごとの速度。右下：k-meansで選んだ行動空間。速度は曲率からの推定で、実測ではありません。',
          en: 'Analysis of the Thunder Hill Pro race line computed in March 2024. Left: the line colored by estimated speed, with corners numbered. Top right: speed along the lap. Bottom right: the action space chosen by k-means. Speeds are estimated from curvature, not measured.',
        },
      },
      {
        src: { ja: media('deepracer/dubai_open_ccw.ja.svg'), en: media('deepracer/dubai_open_ccw.en.svg') },
        alt: { ja: 'Dubai Openの走行ラインの分析', en: 'Analysis of the Dubai Open race line' },
        caption: {
          ja: 'Dubai Open（反時計回り、2024年4月に計算した走行ライン）の同じ分析。',
          en: 'The same analysis for Dubai Open (counterclockwise), from the race line computed in April 2024.',
        },
      },
    ],
  },
];

export const made: Entry[] = [
  {
    id: 'macropad',
    title: { ja: 'マクロパッドとフットペダル', en: 'Macropad and foot pedal' },
    text: {
      ja: '9個のキー、小さな画面、ノブがついたマクロパッドと、フットペダルを自作しました。',
      en: 'I built a nine-key macropad with a small screen and a knob, and a foot pedal, from scratch.',
    },
    figure: {
      shots: [1, { at: 0, focus: '50% 100%' }, { at: 2, focus: '32% 50%' }],
      kind: 'prints',
      caption: {
        ja: '裏側の配線、完成したマクロパッド、キー配置を切り替えているところ。',
        en: 'The wiring underneath, the finished macropad, and switching key layouts.',
      },
    },
    mediaLabel: { ja: '写真・動画', en: 'Photos and video' },
    more: [
      {
        text: {
          ja: 'スイッチをマイコンに配線してプログラムを書き、キー配置を切り替えるパソコン用のPythonアプリも作りました。画面には今の配置が表示されます。',
          en: 'I wired the switches to a microcontroller, programmed it, and wrote a small Python app for the computer that switches key layouts. The screen shows which layout is on.',
        },
      },
    ],
    media: [
      {
        src: media('macropad/finished.webp'),
        thumb: media('macropad/finished-sm.webp'),
        alt: { ja: '完成したマクロパッド', en: 'The finished macropad' },
        caption: { ja: '完成したマクロパッド。', en: 'The finished macropad.' },
      },
      {
        src: media('macropad/wiring.webp'),
        thumb: media('macropad/wiring-sm.webp'),
        alt: { ja: 'マクロパッドの裏側の配線', en: 'Wiring on the back of the macropad' },
        caption: { ja: '裏側の配線。スイッチと画面をマイコンにつないでいます。', en: 'The wiring underneath, connecting the switches and screen to the microcontroller.' },
      },
      {
        src: media('macropad/companion.mp4'),
        thumb: media('macropad/companion-poster.webp'),
        video: true,
        alt: { ja: 'マクロパッドとパソコン側のアプリ', en: 'The macropad and its companion app' },
        caption: {
          ja: 'キー配置を切り替えているところ。途中でモニターに映るのは、パソコン側のPythonアプリです。',
          en: 'Switching key layouts. The code on the monitor is the Python app that runs on the computer.',
        },
      },
    ],
  },
  {
    id: 'games',
    period: '2026',
    title: { ja: 'ゲーム制作', en: 'Making games' },
    text: {
      ja: '最近、ゲームも作り始めました。授業で作ったパズルアクションの「Patch」と、ロボットに教えて育てる「Syntherra」（試作中）です。',
      en: 'I recently started making games: Patch, a puzzle platformer I made for a class, and Syntherra, a prototype where you teach robots.',
    },
    more: [
      {
        heading: 'Patch',
        text: {
          ja: 'どのステージも「壊れた部屋」です。ものを置いたり、「トゲは危険」のようなルールを書き換えたりして直し、旗まで走ります。PythonとPyxelで作り、絵と効果音も自作しました。',
          en: 'Every level is a broken room. You fix it by placing objects and rewriting rules like “spike is deadly”, then run to the flag. I wrote it in Python with Pyxel and made the sprites and sounds myself.',
        },
      },
      {
        heading: 'Syntherra',
        text: {
          ja: 'Pythonに似た小さな言語でロボットに教えると、裏で本物のscikit-learnのモデルが学習されます。Godotで試作しています。',
          en: 'You teach robots in a small Python-like language, and behind the scenes that trains real scikit-learn models. I’m prototyping it in Godot.',
        },
      },
    ],
    figure: {
      shots: [0, 1],
      kind: 'screens',
      caption: {
        ja: 'Patchのタイトル画面と、ルールを「トゲは歩ける」に書き換えてトゲの上を走っているところ。',
        en: 'Patch: the title screen, and running over the spikes after changing “spike is deadly” to “spike is walkable”.',
      },
    },
    links: [{ label: { ja: 'Patchをブラウザで遊ぶ', en: 'Play Patch in the browser' }, href: url('/play/patch/') }],
    mediaLabel: { ja: 'Patchの画面', en: 'Patch screenshots' },
    media: [
      {
        src: media('games/patch-title.webp'),
        thumb: media('games/patch-title-sm.webp'),
        alt: { ja: 'Patchのタイトル画面', en: 'The title screen of Patch' },
        caption: { ja: 'タイトル画面。スプライトはすべて自作です。', en: 'The title screen. All the sprites are my own.' },
      },
      {
        src: media('games/patch-run.webp'),
        thumb: media('games/patch-run-sm.webp'),
        alt: { ja: 'トゲの上を走るキャラクター', en: 'The character running over the spikes' },
        caption: {
          ja: 'ステージ4「Defang the Spikes」。「spike is deadly」を「spike is walkable」に書き換えたので、トゲの上を歩いて旗まで行けます。',
          en: 'Level 4, “Defang the Spikes”. I changed “spike is deadly” to “spike is walkable”, so the player can walk straight over them to the flag.',
        },
      },
      {
        src: media('games/patch-code.webp'),
        thumb: media('games/patch-code-sm.webp'),
        alt: { ja: 'ルールの一覧を編集するCODEタブ', en: 'The CODE tab, editing the list of rules' },
        caption: {
          ja: 'ルールを編集するCODEタブ。鍵のついていない行は単語を入れ替えられ、結果は上のプレビューにすぐ反映されます。',
          en: 'The CODE tab, where you edit the rules. You can swap words on any line without a lock, and the preview above updates right away.',
        },
      },
    ],
  },
];

/** The About map. Add travel destinations to `travelled`; `years` appear next to each place once filled in. */
export const places: { lived: Place[]; heritage: Place[]; travelled: Place[] } = {
  lived: [
    { name: { ja: '日本', en: 'Japan' }, lon: 139.7, lat: 35.7, years: '', side: 'right' },
    { name: { ja: 'シンガポール', en: 'Singapore' }, lon: 103.8, lat: 1.35, years: '', side: 'right' },
    { name: { ja: 'インド', en: 'India' }, lon: 77.2, lat: 28.6, years: '', side: 'left' },
    { name: { ja: 'ドイツ', en: 'Germany' }, lon: 10.4, lat: 51.2, years: '', side: 'above' },
  ],
  heritage: [{ name: { ja: 'タイ', en: 'Thailand' }, lon: 100.5, lat: 13.75, side: 'left' }],
  travelled: [],
};

export const experience: Line[] = [
  {
    period: { ja: '2026年4月〜', en: 'Apr 2026 – now' },
    title: { ja: '慶應義塾大学 中澤・大越研究室', en: 'Nakazawa and Okoshi Lab, Keio University' },
    text: {
      ja: '少ない録画から手話を認識する研究をしています。現在のテーマは連続手話です。',
      en: "I research how to recognize signs from only a few examples. I'm now working on continuous signing.",
    },
  },
  {
    period: { ja: '2025年6月〜9月', en: 'Jun – Sep 2025' },
    title: { ja: 'Side International（ローカライズQA）', en: 'Localization QA, Side International' },
    text: {
      ja: 'ローカライズされたソフトウェアをテストし、翻訳や用語、画面表示の問題を報告しました。新しいビルドの回帰テストも担当しました。',
      en: 'I tested localized software for translation, terminology and display problems, and ran regression tests on new builds.',
    },
  },
  {
    period: { ja: '2024年6月〜2025年1月', en: 'Jun 2024 – Jan 2025' },
    title: 'Cambridge Center for International Research',
    text: {
      ja: '研究プログラム（Cambridge Future Scholar）でGazeSwinを開発しました。',
      en: 'A research program (Cambridge Future Scholar) where I built GazeSwin.',
    },
  },
];

export const education: Line = {
  period: { ja: '2029年9月卒業予定', en: 'Expected Sep 2029' },
  title: {
    ja: '学士（環境情報学）',
    en: 'B.A. in Environment and Information Studies',
  },
  sub: { ja: '慶應義塾大学 環境情報学部（湘南藤沢キャンパス）', en: 'Keio University, Shonan Fujisawa Campus' },
  text: {
    ja: 'コンピュータサイエンスとAIを中心に、英語で学んでいます（GIGAプログラム）。GPA 3.87/4.0。',
    en: 'I focus on computer science and AI, and my courses are taught in English (GIGA Program). GPA 3.87/4.0.',
  },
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
      ja: 'PyTorch、MediaPipe、Few-shot学習、メタ学習、DTW、Vision Transformer、強化学習',
      en: 'PyTorch, MediaPipe, few-shot and meta-learning, DTW, vision transformers, reinforcement learning',
    },
  },
  { label: { ja: 'Web・クラウド', en: 'Web and cloud' }, items: 'React, WebSocket, Git, AWS, Microsoft Azure' },
  { label: { ja: '競技プログラミング', en: 'Competitive programming' }, items: { ja: 'AtCoder 青（最高1920、主に2024年に参加）', en: 'AtCoder Blue (highest rating 1920, mostly active in 2024)' } },
];
