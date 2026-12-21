import { url, type Text } from '../i18n';

export interface Link {
  label: Text;
  href: string;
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
export type Scene = 'city' | 'track' | 'macropad' | 'level';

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
      /** Positions in `media` of the items shown; each opens the album there. */
      shots: number[];
      kind: 'photos' | 'paper';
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
const SITE_REPO = 'https://github.com/yoyo222/portfolio';

export const profile = {
  name: { ja: '田上 陽太', en: 'Yota Taue' } as Text,
  romaji: 'Yota Taue',
  kanji: '田上陽太',
  greeting: { ja: 'はじめまして、田上陽太です。', en: "Hi, I'm Yota." } as Text,
  tagline: {
    ja: '慶應義塾大学 環境情報学部で、コンピュータサイエンスとAIを中心に学んでいます。中澤・大越研究室では手話認識を研究しています。普通のカメラ映像から人の動きを読み取る、コンピュータビジョンの技術に関心があります。',
    en: "I study computer science and AI at Keio University, and research sign language recognition in the Nakazawa and Okoshi Lab. I'm interested in computer vision that understands people from an ordinary camera.",
  } as Text,
  /** The short profile in the hero. */
  summary: [
    {
      label: { ja: '大学', en: 'Degree' },
      text: {
        ja: '慶應義塾大学 環境情報学部（コンピュータサイエンス・AI中心、2029年9月卒業予定）',
        en: 'B.A. in Environment and Information Studies, Keio University (computer science and AI; expected 2029)',
      },
    },
    {
      label: { ja: '研究', en: 'Research' },
      text: { ja: '手話認識（少数ショット学習、連続手話）', en: 'Sign language recognition: few-shot learning, continuous signing' },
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
      ja: '日本のほか、シンガポール、インド、ドイツで暮らしたことがあり、タイにもルーツがあります。日本語と英語を使って育ち、今はドイツ語とタイ語も勉強しています。',
      en: "Besides Japan, I've lived in Singapore, India and Germany, and I have Thai heritage. I grew up speaking Japanese and English, and I'm learning German and Thai.",
    },
    {
      ja: '研究以外では、テニスやゲームをしたり、旅行に出かけたりしています。キーボードやゲームなど、手を動かして何かを作るのも好きです。',
      en: 'Outside of research I play tennis and video games, and I travel when I can. I also like making things, from keyboards to small games.',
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
        ja: 'タイ北部（Mae Kok Foundationの児童養護施設での寮の建設、アカ族の村）と福島（WWOOF Japanでの農作業）でボランティア。Harvard Model United Nationsに法務委員会の代表として参加。',
        en: "Volunteering in northern Thailand (building dormitories at the Mae Kok Foundation's children's home, and in an Akha village) and in Fukushima (farm work through WWOOF Japan). Delegate at Harvard Model United Nations, Legal Committee.",
      },
    },
  ] as { label: Text; text: Text }[],
  photo: url('/media/photo-placeholder.svg'),
  email: { user: 'yota.taue', domain: 'gmail.com' },
  // Links with an empty href are hidden until filled in.
  links: [
    { label: 'GitHub', href: 'https://github.com/yoyo222' },
    { label: 'AtCoder', href: '' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/yota-taue-5928232a5/' },
    { label: { ja: '履歴書（PDF）', en: 'CV (PDF)' }, href: '' },
  ] as Link[],
  updated: { ja: '2026年12月', en: 'December 2026' } as Text,
};

export const projects: Project[] = [
  {
    id: 'continuous',
    period: { ja: '2026年10月〜', en: 'Oct 2026 – now' },
    status: { ja: '進行中', en: 'In progress' },
    title: { ja: '連続した手話からの少数ショット単語検出', en: 'Few-shot sign spotting in continuous signing' },
    role: { ja: '中澤・大越研究室（学部研究）', en: 'Undergraduate research, Nakazawa and Okoshi Lab' },
    lead: {
      ja: '会話の手話では、単語と単語の間に区切りがありません。ユーザーが1〜2回の録画で登録した単語を、続けて表される手話の中からリアルタイムで見つけられるかを研究しています。',
      en: 'In conversation, signs follow one another with no pauses between them. I am studying whether a system can find signs that a user registered from one or two recordings, while someone signs continuously, in real time.',
    },
    body: [
      {
        ja: '下の研究で扱った認識は、1つの映像に1単語だけが映っていることが前提でした。映像を決まった長さで区切って照合するため、区切りをまたぐ単語は見つけられず、単語の始まりと終わりも学習していません。会話で使うには、この前提を外す必要があります。',
        en: 'The recognizer in the project below assumes one sign per clip. It matches fixed-length windows, so a sign that crosses a window edge is missed, and it never learned where a sign begins or ends. Using it in conversation means dropping that assumption.',
      },
      {
        ja: 'まだ初期段階のため、結果は固まってから載せます。',
        en: 'The work is at an early stage; I will add results once they hold up.',
      },
    ],
    figure: 'pipeline',
    caption: {
      ja: '研究で扱うシステムの構成。1〜2本の録画で登録した単語をメモリに保持し、リアルタイムの手話を1フレームずつ照合します。登録していない手話には反応しないことが条件です。',
      en: 'The kind of system the project studies: signs registered from one or two clips are kept in memory, and live signing is compared with them frame by frame. Unregistered signs should produce nothing.',
    },
  },
  {
    id: 'research',
    period: { ja: '2026年4月〜9月', en: 'Apr – Sep 2026' },
    title: { ja: '骨格特徴点を用いた少数ショット手話認識', en: 'Few-shot sign recognition from pose landmarks' },
    role: { ja: '中澤・大越研究室（学部研究）', en: 'Undergraduate research, Nakazawa and Okoshi Lab' },
    lead: {
      ja: '学習に含まれない手話を、数本の録画だけで認識できるか。評価用の単語を学習から完全に除いた条件で、MediaPipeの特徴点と動的時間伸縮法（DTW）による照合手法をWLASLで検証しました。',
      en: 'Can a model recognize a sign it was never trained on, from only a few recordings of it? I studied this on WLASL with a landmark encoder and dynamic time warping, keeping every test sign out of training.',
    },
    body: [
      {
        ja: 'この評価で見つかった3つの問題に対処し、未学習の手話での10-way 5-shot正解率は67.1%から76.1%になりました。',
        en: 'Addressing three failure modes that this evaluation exposed raised 10-way 5-shot accuracy on unseen signs from 67.1% to 76.1%.',
      },
    ],
    more: [
      {
        heading: { ja: '評価方法', en: 'Setup' },
        text: {
          ja: 'WLASLのうち録画が10本以上ある85語を、学習用45語と評価用40語に重ならないよう分けました。N語をK本ずつ登録し、新しい録画がどの語かを当てる試行を1,000回行い、その平均を結果としています。差が1ポイント未満のものは、差があるとはみなしていません。',
          en: 'The 85 WLASL signs with at least 10 recordings are split into 45 training and 40 test signs, with no sign in both. A model registers K recordings of each of N signs, then classifies new ones. Every number is the mean of 1,000 such episodes, and differences under one point are not claimed.',
        },
      },
      {
        heading: { ja: '分かったこと', en: 'Findings' },
        text: {
          ja: 'MediaPipeは38%のフレームで手を検出できておらず、そこをゼロで埋めた姿勢が、どの手話とも低いコストで一致していました。評価用40語のうち29語は以前の追加学習で使われていたため、追加学習したモデルはどのモデルも見ていない11語で比べています。また追加学習では、損失が下がり続ける一方で、正解率は53%から22%に落ちていました。',
          en: 'MediaPipe missed the hands in 38% of frames, and filling them with zeros produced a pose that matched almost any sign cheaply. 29 of the 40 test signs had been used in earlier fine-tuning, so fine-tuned models are compared on the 11 that no model had seen. And during fine-tuning, the loss kept falling while accuracy dropped from 53% to 22%.',
        },
      },
      {
        heading: { ja: '対処', en: 'Method' },
        text: {
          ja: '検出に失敗したフレームでは直前の姿勢を最大5フレーム保つようにし、正解率が5〜9ポイント上がりました。埋め込みをフレームごとに正規化して「縮めるだけで損失が下がる」解をなくすと、Soft-DTW損失（γ = 0.1）での追加学習が3つの設定すべてで効くようになりました。Soft-DTWをGPUでまとめて計算し、1エポックを51分から67秒（RTX 3060 1枚）に短縮しています。',
          en: 'Missed detections now hold the last detected pose for up to five frames, which added 5 to 9 points. Normalizing every embedding frame to unit length removed the shrinking shortcut, after which fine-tuning with a Soft-DTW loss (γ = 0.1) improved all three settings. Computing Soft-DTW in batches on the GPU cut an epoch from 51 minutes to 67 seconds on one RTX 3060.',
        },
      },
      {
        heading: { ja: '限界', en: 'Limitations' },
        text: {
          ja: '比較に使える11語は少なく、WLASLでは同じ人が学習と評価の両方に出てきます。学習も1つのシードでしか行っていません。また、この手法は連続した手話を扱えません。その課題は上の研究で取り組んでいます。',
          en: 'The clean test set has only 11 signs, WLASL repeats signers across the split, and training used a single seed. The pipeline also fails on continuous signing, which the project above takes up.',
        },
      },
    ],
    stack: 'Python, PyTorch, MediaPipe, NumPy',
    links: [
      { label: { ja: '技術レポート', en: 'Technical report' }, href: `${HANDY_REPO}/tree/main/research` },
      { label: { ja: 'コード', en: 'Code' }, href: `${HANDY_REPO}/tree/main/research/experiments` },
    ],
    figure: 'results',
    caption: {
      ja: '学習に含まれない手話での正解率（WLASL、各設定1,000回の試行の平均）。灰色が元のエンコーダ、青が追加学習後。',
      en: 'Accuracy on signs never seen in training (WLASL, mean of 1,000 episodes per setting). Gray: the original encoder. Blue: after fine-tuning.',
    },
  },
  {
    id: 'handy',
    period: { ja: '2024年〜', en: '2024 – now' },
    title: 'Handy',
    role: { ja: 'Allen Leeと共同開発', en: 'With Allen Lee' },
    lead: {
      ja: '新しい手話を2回録画するだけで登録でき、Webカメラの映像からその場で認識するWebアプリです。Allen Leeと2人で、アプリ甲子園2024に向けて開発しました。',
      en: 'A web app that learns a new sign from two recordings and recognizes it live from a webcam. Allen Lee and I built it for App Koshien 2024.',
    },
    more: [
      {
        heading: { ja: '仕組み', en: 'How it works' },
        text: {
          ja: 'ReactのフロントエンドからWebSocketでWebカメラの映像をPythonのサーバーに送ります。サーバーではMediaPipeで手の位置を取り出し、エンコーダで各フレームを特徴ベクトルに変換して、登録した録画と動的時間伸縮法（DTW）で照合します。そのため、単語を追加しても再学習はいりません。',
          en: 'The React frontend streams webcam frames over WebSocket to a Python server. MediaPipe finds the hands, an encoder turns each frame into a feature vector, and dynamic time warping (DTW) matches the sequence against the registered recordings, so adding a sign needs no retraining.',
        },
      },
      {
        heading: { ja: '担当', en: 'My part' },
        text: {
          ja: '元のエンコーダはAllenが学習し、私はブラウザとサーバー間の通信と、少数例での照合を担当しました。その後、上の研究で得た改善の一部（ユーザー自身の録画から判定のしきい値を決める仕組みなど）をアプリにも取り入れています。',
          en: "Allen trained the original encoder; I built the streaming between browser and server and the few-shot matching. Some fixes from the research above later went back into the app, such as a rejection threshold calibrated from each user's own recordings.",
        },
      },
    ],
    award: {
      ja: 'アプリ甲子園2024 AI開発部門 準優勝、モンスターラボ賞',
      en: 'Second place, AI development category, and the Monster Lab Prize at App Koshien 2024',
    },
    stack: 'Python, PyTorch, MediaPipe, React, TypeScript, WebSocket',
    links: [{ label: { ja: 'コード', en: 'Code' }, href: HANDY_REPO }],
    figure: 'handy',
    caption: {
      ja: '新しい手話を2回録画して登録し、その場で認識しているところ。',
      en: 'Registering a new sign from two recordings, then recognizing it live.',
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
      ja: 'スマートフォンの前面カメラの画像から、画面のどこを見ているかを推定するモデルです。Swin TransformerとCBAMを使い、学習に含まれない人に対する誤差は平均2.33 cmでした。',
      en: "A model that estimates where someone is looking on a phone screen from the front camera, using Swin Transformers with CBAM attention. On people it hadn't seen in training, its average error was 2.33 cm.",
    },
    more: [
      {
        text: {
          ja: '入力はiTrackerと同じ（両目と顔の画像、画面内での顔の位置）で、畳み込み層の代わりにSwin TransformerとCBAMを使います。前処理と学習のパイプラインを作り、GazeCaptureの約39万フレームを人ごとに分けて学習しました。Dr. Robail Yasrabに指導していただきました。',
          en: "It takes iTracker's inputs (both eyes, the face, and a grid marking where the face is in the frame) and replaces the convolutional layers with Swin Transformer blocks followed by CBAM. I built the preprocessing and training pipeline and trained on about 390,000 GazeCapture frames, split by person, with guidance from Dr. Robail Yasrab.",
        },
      },
      {
        text: {
          ja: '2026年に、論文を2ページの短い版に書き直しました。元の版では比較対象のモデルと比べていましたが、その学習条件をもう確かめられないため、改訂版ではこのモデル自身の結果と限界だけを載せています。',
          en: "In 2026 I rewrote the paper as a two-page short version. The original compared against baselines whose training I can no longer verify, so the revision reports only this model's results and states its limits.",
        },
      },
    ],
    links: [{ label: { ja: '論文（PDF、2026年改訂）', en: 'Paper (PDF, revised 2026)' }, href: PAPER }],
    figure: {
      shots: [0, 1],
      kind: 'paper',
      caption: {
        ja: '2026年に改訂した2ページの論文。1ページ目にモデル、2ページ目に結果と限界をまとめています。',
        en: 'The revised two-page paper (2026): the model on page 1, results and limits on page 2.',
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
          ja: '2ページ目：テストデータでの誤差（端末別を含む）と、限界。',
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
      ja: '4日間のハッカソンで作ったスマートフォン向けアプリです。場所の写真を撮ると、画像生成モデルがその場所の昔の姿を想像した画像に変換します。チームの技術面をまとめました。',
      en: 'A phone app built in a four-day hackathon: take a photo of a place, and a generative model turns it into an image of how the place might have looked long ago. I led the team’s technical work.',
    },
    more: [
      {
        text: {
          ja: 'Reactでフロントエンドを作りました。カメラ画面、生成した画像のアルバムと地図、three.jsによる3DのAR表示があります。撮った写真はHugging FaceのAPIを通して、画像変換モデル（Stable Diffusion XL）に送ります。',
          en: 'I built the React frontend: a camera view, an album and map of the generated images, and a 3D AR view in three.js. Photos go to an image-to-image model (Stable Diffusion XL) through the Hugging Face API.',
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
        ja: 'アプリの考え方。スマートフォンの画面に、同じ場所の昔の姿が重なります。',
        en: 'The idea: the phone shows a generated past over today’s street.',
      },
    },
  },
  {
    id: 'frc',
    period: { ja: '2023〜2025年', en: '2023 – 2025' },
    title: 'FIRST Robotics Competition',
    role: { ja: 'Hibana Technology（共同創設者、技術リード）', en: 'Hibana Technology, co-founder and technical lead' },
    text: {
      ja: '高校でロボットチームを共同で立ち上げ、技術面をまとめました。チームで100万円以上の資金を集め、2024年のHawaii Regional（ハワイ地区大会）に出場しました。',
      en: 'I co-founded a high school robotics team and led its technical work. We raised over ¥1 million to fund the season and competed at the 2024 Hawaii Regional.',
    },
    more: [
      {
        text: {
          ja: '操縦者の入力から、4つのモジュールそれぞれの車輪の向きと速度を計算するスワーブドライブのプログラムを書きました。これでロボットは、向きを変えながら好きな方向に走れます。配線と電装も担当し、後輩に教えました。',
          en: "I programmed the swerve drive, which turns the driver's input into a steering angle and wheel speed for each of the four modules, so the robot can drive in any direction while turning. I also did the wiring and electronics, and taught both to newer members.",
        },
      },
      { text: { ja: 'チームは今も活動を続けています。', en: 'The team is still competing.' } },
    ],
    figure: {
      shots: [3, 1, 0],
      kind: 'photos',
      caption: {
        ja: '大会の会場、完成したロボット、スワーブドライブの初期のテスト。',
        en: 'At the competition, the finished robot, and an early test of the swerve drive.',
      },
    },
    mediaLabel: { ja: '写真・動画', en: 'Photos and videos' },
    media: [
      {
        src: media('frc/drive-test.mp4'),
        thumb: media('frc/drive-test-poster.webp'),
        video: true,
        alt: { ja: 'スワーブドライブの走行テスト', en: 'Testing the swerve drive' },
        caption: {
          ja: '車体だけの段階でのスワーブドライブのテスト。4つのモジュールがそれぞれ向きを変えるので、走りながら車体を回転させられます。',
          en: 'Testing the swerve drive before the rest of the robot was built. Each of the four modules steers on its own, so the chassis can spin while it drives.',
        },
      },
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
        caption: { ja: '作業台での配線。', en: 'Wiring on the workbench.' },
      },
      {
        src: media('frc/arena.webp'),
        thumb: media('frc/arena-sm.webp'),
        alt: { ja: '大会会場の観客席とフィールド', en: 'The stands and field at a competition' },
        caption: { ja: '大会会場で、チームの席から。', en: "At a competition, from the team's seats." },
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
      ja: 'AWSが毎月開催する自動運転レースのリーグで、強化学習のモデルを訓練しました。オープンソースのK1999実装をもとに各コースを独自に分析し、走行ラインに沿って速く走るほど報酬が高くなる関数を設計しました。',
      en: "Trained reinforcement learning models for AWS's monthly autonomous racing league. I built on an open-source K1999 race-line implementation with my own analysis of each track, and wrote reward functions that pay the car for following the line at speed.",
    },
    more: [
      {
        text: {
          ja: 'K1999は、コースの幅を使ってコーナーをなるべく緩やかに曲がる走行ラインを計算します。分析ではそのラインの曲率から各地点の速度を推定し、加減速の限界も考えて、コーナーとブレーキの位置、ラップタイムの目安を出します。',
          en: "K1999 computes a racing line that takes each corner as wide as the track allows. My analysis estimates a speed for every point from the line's curvature, limited by how quickly the car can brake and accelerate, which gives the corners, the braking zones and an estimated lap time.",
        },
      },
      {
        text: {
          ja: 'さらに、ライン上で必要なステアリング角と速度の組をk-meansでまとめ、モデルが選ぶ行動の候補（行動空間）をコースに合わせて決めます。走行ラインの計算にはChristopher Thompson氏のK1999実装（MITライセンス）を使っています。',
          en: "It then clusters the steering angles and speeds needed along the line with k-means, giving the model a small set of actions fitted to the track instead of a generic grid. The race lines themselves come from Christopher Thompson's K1999 code (MIT license).",
        },
      },
    ],
    award: {
      ja: '参加者3,800人以上のうち世界100位以内、AWS AI & ML Scholarship',
      en: 'Global top 100 of more than 3,800 students, and the AWS AI & ML Scholarship',
    },
    links: [{ label: { ja: '分析のコード', en: 'Analysis code' }, href: `${SITE_REPO}/blob/main/tools/deepracer.py` }],
    figure: {
      scene: 'track',
      data: true,
      alt: {
        ja: 'Thunder Hill Proのコースと走行ライン。ラインの高さと色が推定速度を表す',
        en: 'The Thunder Hill Pro track and race line; the height and colour of the band show estimated speed',
      },
      caption: {
        ja: 'Thunder Hill Proの走行ライン。帯の高さと色は、曲率から推定した速度です。',
        en: 'The Thunder Hill Pro race line. The height and colour of the band show the speed estimated from curvature.',
      },
    },
    mediaLabel: { ja: '分析の図', en: 'Analysis figures' },
    media: [
      {
        src: { ja: media('deepracer/thunder_hill_pro.ja.svg'), en: media('deepracer/thunder_hill_pro.en.svg') },
        alt: { ja: 'Thunder Hill Proの走行ラインの分析', en: 'Analysis of the Thunder Hill Pro race line' },
        caption: {
          ja: 'Thunder Hill Pro（2024年3月に計算した走行ライン）の分析。左：推定速度で色分けしたラインとコーナー。右上：距離ごとの速度。右下：k-meansで選んだ行動空間。速度は曲率からの推定で、実測ではありません。',
          en: 'Analysis of the Thunder Hill Pro race line computed in March 2024. Left: the line coloured by estimated speed, with corners numbered. Top right: speed along the lap. Bottom right: the action space chosen by k-means. Speeds are estimated from curvature, not measured.',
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
      ja: '9個のキーと小さなOLED画面、ノブのついたマクロパッドと、フットペダルを一から作りました。',
      en: 'A nine-key macropad with a small OLED screen and a knob, and a foot pedal, both built from scratch.',
    },
    figure: {
      scene: 'macropad',
      alt: {
        ja: '9個のキー、OLED画面、ノブのついたマクロパッドとフットペダル',
        en: 'A macropad with nine keys, an OLED screen and a knob, next to a foot pedal',
      },
      caption: {
        ja: 'キーを押すと、画面に今のキー配置が表示されます。',
        en: 'Pressing keys; the screen shows which layout is active.',
      },
    },
    mediaLabel: { ja: '写真・動画', en: 'Photos and video' },
    more: [
      {
        text: {
          ja: 'スイッチをマイコンに配線してプログラムを書き、キー配置を切り替えるPythonの常駐アプリ（タスクトレイで動作）も作りました。画面には今の配置が表示されます。',
          en: 'I wired the switches to a microcontroller and programmed it, and wrote a Python app that runs in the system tray and switches between key layouts. The screen shows which layout is active.',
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
          ja: 'キー配置を切り替えると、画面に今の配置が表示されます。モニターに映っているのはパソコン側のPythonアプリです。',
          en: 'Switching key layouts; the screen shows which one is active. The code on the monitor is the Python companion app.',
        },
      },
    ],
  },
  {
    id: 'games',
    period: '2026',
    title: { ja: 'ゲーム制作（初心者）', en: 'Making games, as a beginner' },
    text: {
      ja: '最近ゲーム作りを始めました。授業で作ったパズルアクションと、ロボットに教えるゲームの試作があります。',
      en: "I've recently started making games: a puzzle platformer for a class, and a prototype about teaching robots.",
    },
    more: [
      {
        heading: 'Patch',
        text: {
          ja: '壊れた部屋にオブジェクトを置いたり、「トゲは危険」のようなルールを書き換えたりして直し、ゴールまで走るパズルアクションです。PythonとPyxelで書き、スプライトと音も自分で作りました。',
          en: 'Each level is a broken room that you fix by placing objects and rewriting its rules, like “spike is deadly”, then run to the flag. Written in Python with Pyxel; I made the sprites and sounds myself.',
        },
      },
      {
        heading: 'Syntherra',
        text: {
          ja: 'Pythonに似た小さな言語でロボットに教えると、実際にscikit-learnのモデルが学習されるゲームです。Godotで試作しています。',
          en: 'A game I’m prototyping in Godot, where you teach robots through a small Python-like language and the teaching trains real scikit-learn models.',
        },
      },
    ],
    figure: {
      scene: 'level',
      alt: {
        ja: 'トゲとゴールの旗がある、ブロックでできたステージ。キャラクターがトゲを跳び越えて旗まで走る',
        en: 'A block level with spikes and a flag; a character jumps the spikes and runs to the flag',
      },
      caption: {
        ja: 'Patchのステージのイメージ。部屋を直してから、旗まで走ります。',
        en: 'A level in the style of Patch: fix the room, then run to the flag.',
      },
    },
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
      ja: '少数の例から手話を認識する手法を研究し、現在は連続した手話に取り組んでいます。',
      en: 'Undergraduate research on few-shot sign language recognition, now on continuous signing.',
    },
  },
  {
    period: { ja: '2025年6月〜9月', en: 'Jun – Sep 2025' },
    title: { ja: 'Side International（ローカライズQA）', en: 'Localization QA, Side International' },
    text: {
      ja: 'ローカライズされたソフトウェアをテストし、翻訳・用語・画面表示の不具合を報告しました。新しいビルドの回帰テストも担当しました。',
      en: 'Tested localized software for translation, terminology and UI defects, and ran regression tests on new builds.',
    },
  },
  {
    period: { ja: '2024年6月〜2025年1月', en: 'Jun 2024 – Jan 2025' },
    title: 'Cambridge Center for International Research',
    text: {
      ja: '研究プログラム（Cambridge Future Scholar）でGazeSwinを開発しました。',
      en: 'Research program (Cambridge Future Scholar), where I built GazeSwin.',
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
    ja: 'コンピュータサイエンスとAIを中心に履修（英語で学ぶGIGAプログラム）。GPA 3.87/4.0。',
    en: 'Coursework centred on computer science and AI, in the English-taught GIGA Program. GPA 3.87/4.0.',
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
      ja: 'PyTorch、MediaPipe、少数ショット学習、DTW、Vision Transformer、強化学習',
      en: 'PyTorch, MediaPipe, few-shot learning, DTW, vision transformers, reinforcement learning',
    },
  },
  { label: { ja: 'Web・クラウド', en: 'Web and cloud' }, items: 'React, WebSocket, Git, AWS, Microsoft Azure' },
  { label: { ja: '競技プログラミング', en: 'Competitive programming' }, items: { ja: 'AtCoder 青', en: 'AtCoder Blue' } },
];
