'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  Heart,
  House,
  Music,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Snowflake,
  Star,
  Target,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

type Mode = 'learn' | 'practice' | 'challenge';
type Phase =
  | 'map'
  | 'briefing'
  | 'calculate'
  | 'hunt'
  | 'explain'
  | 'result'
  | 'review'
  | 'collection'
  | 'certificate';
type CertificateTier = 'learning' | 'formal' | 'perfect';
type Question = {
  prompt: string;
  answer: number;
  unit: string;
  formula: string;
  hint: string;
  values: string;
  shape: 'circle' | 'sector';
  angle?: number;
};
type WrongItem = {
  key: string;
  level: number;
  questionIndex: number;
  mode?: Mode;
  correctStreak: number;
};

const MODES: Record<
  Mode,
  { name: string; ribbon: string; desc: string; color: string }
> = {
  learn: {
    name: '學習模式',
    ribbon: '看提示，找出答案',
    desc: '不限時間，跟著提示找出舉著正確答案牌的卡皮巴拉。',
    color: '#3f8b67',
  },
  practice: {
    name: '熟練模式',
    ribbon: '每題 20 秒',
    desc: '每題有 20 秒，可提早敲擊舉著正確數字答案的卡皮巴拉。',
    color: '#c38328',
  },
  challenge: {
    name: '挑戰模式',
    ribbon: '每關 5 題・可暫停',
    desc: '每關完成 5 題；計算時可暫停倒數，準備好再繼續挑戰。',
    color: '#ba4b43',
  },
};

const LEVELS = [
  {
    id: 1,
    name: '圓圓松林',
    grid: 3,
    focus: '圓周長・圓面積',
    scene: '松林雪丘',
    image: '/assets/level-round-pine.png',
    alt: '充滿圓形花圈與圓形燈飾的聖誕松林',
  },
  {
    id: 2,
    name: '扇形禮物工坊',
    grid: 3,
    focus: '弧長・扇形面積',
    scene: '薑餅工坊',
    image: '/assets/level-sector-workshop.png',
    alt: '用扇形禮盒與弧形窗戶布置的聖誕禮物工坊',
  },
  {
    id: 3,
    name: '星光幾何廣場',
    grid: 3,
    focus: '扇形周長・綜合題',
    scene: '星光廣場',
    image: '/assets/level-starlight-plaza.png',
    alt: '布滿星光與幾何圖案的聖誕村廣場',
  },
];

const QUESTIONS: Question[][] = [
  [
    {
      prompt: '直徑 10 公分的圓，圓周長約是多少？',
      answer: 31.4,
      unit: '公分',
      formula: '直徑 × 3.14',
      hint: '圓周長＝直徑×3.14',
      values: '直徑＝10 公分',
      shape: 'circle',
    },
    {
      prompt: '半徑 6 公分的圓，面積約是多少？',
      answer: 113.04,
      unit: '平方公分',
      formula: '半徑 × 半徑 × 3.14',
      hint: '面積要記得半徑平方',
      values: '半徑＝6 公分',
      shape: 'circle',
    },
    {
      prompt: '圓周長是 62.8 公分，直徑是多少？',
      answer: 20,
      unit: '公分',
      formula: '圓周長 ÷ 3.14',
      hint: '用圓周長反推直徑',
      values: '圓周長＝62.8 公分',
      shape: 'circle',
    },
  ],
  [
    {
      prompt: '半徑 10 公分、圓心角 90° 的扇形，面積約是多少？',
      answer: 78.5,
      unit: '平方公分',
      formula: '半徑² × 3.14 × 90/360',
      hint: '90° 是整個圓的 1/4',
      values: '半徑＝10 公分　圓心角＝90°',
      shape: 'sector',
      angle: 90,
    },
    {
      prompt: '半徑 12 公尺、圓心角 120° 的扇形，弧長約是多少？',
      answer: 25.12,
      unit: '公尺',
      formula: '半徑 × 2 × 3.14 × 120/360',
      hint: '弧長＝圓周長×角度比例',
      values: '半徑＝12 公尺　圓心角＝120°',
      shape: 'sector',
      angle: 120,
    },
    {
      prompt: '半徑 8 公分、圓心角 45° 的扇形，面積約是多少？',
      answer: 25.12,
      unit: '平方公分',
      formula: '半徑² × 3.14 × 45/360',
      hint: '45° 是整個圓的 1/8',
      values: '半徑＝8 公分　圓心角＝45°',
      shape: 'sector',
      angle: 45,
    },
  ],
  [
    {
      prompt: '半徑 12 公尺、圓心角 120° 的扇形，周長約是多少？',
      answer: 49.12,
      unit: '公尺',
      formula: '弧長 ＋ 半徑 × 2',
      hint: '扇形周長還有兩條半徑',
      values: '半徑＝12 公尺　圓心角＝120°',
      shape: 'sector',
      angle: 120,
    },
    {
      prompt: '半徑 20 公分、圓心角 270° 的扇形，面積約是多少？',
      answer: 942,
      unit: '平方公分',
      formula: '半徑² × 3.14 × 270/360',
      hint: '270° 是整個圓的 3/4',
      values: '半徑＝20 公分　圓心角＝270°',
      shape: 'sector',
      angle: 270,
    },
    {
      prompt: '一個 1/8 圓的扇形，半徑 10 公尺，面積約是多少？',
      answer: 39.25,
      unit: '平方公尺',
      formula: '半徑² × 3.14 × 1/8',
      hint: '先算整圓面積，再取 1/8',
      values: '半徑＝10 公尺　八分之一圓',
      shape: 'sector',
      angle: 45,
    },
  ],
];

const CHALLENGE_QUESTIONS: Question[][] = [
  [
    {
      prompt: '直徑 18 公分的圓，面積約是多少？',
      answer: 254.34,
      unit: '平方公分',
      formula: '(直徑 ÷ 2)² × 3.14',
      hint: '先把直徑除以 2，得到半徑 9 公分',
      values: '直徑＝18 公分',
      shape: 'circle',
    },
    {
      prompt: '圓周長是 94.2 公分，這個圓的半徑是多少？',
      answer: 15,
      unit: '公分',
      formula: '圓周長 ÷ 3.14 ÷ 2',
      hint: '先求直徑，再除以 2',
      values: '圓周長＝94.2 公分',
      shape: 'circle',
    },
    {
      prompt: '直徑 24 公尺的圓形跑道，繞 3 圈共跑多少公尺？',
      answer: 226.08,
      unit: '公尺',
      formula: '直徑 × 3.14 × 3',
      hint: '先算一圈的圓周長，再乘 3 圈',
      values: '直徑＝24 公尺　3 圈',
      shape: 'circle',
    },
    {
      prompt: '圓面積約是 452.16 平方公分，它的直徑是多少？',
      answer: 24,
      unit: '公分',
      formula: '先找半徑平方，再求直徑',
      hint: '452.16÷3.14＝144，所以半徑是 12',
      values: '面積＝452.16 平方公分',
      shape: 'circle',
    },
    {
      prompt: '半徑 12 公分的大圓挖去半徑 5 公分的小圓，剩下面積約多少？',
      answer: 373.66,
      unit: '平方公分',
      formula: '(12²－5²) × 3.14',
      hint: '用大圓面積減去小圓面積',
      values: '大圓半徑＝12　小圓半徑＝5',
      shape: 'circle',
    },
  ],
  [
    {
      prompt: '直徑 20 公分、圓心角 144° 的扇形，面積約是多少？',
      answer: 125.6,
      unit: '平方公分',
      formula: '(直徑 ÷ 2)² × 3.14 × 144/360',
      hint: '先求半徑 10，再乘角度比例 2/5',
      values: '直徑＝20 公分　圓心角＝144°',
      shape: 'sector',
      angle: 144,
    },
    {
      prompt: '直徑 30 公尺、圓心角 72° 的扇形，弧長約是多少？',
      answer: 18.84,
      unit: '公尺',
      formula: '直徑 × 3.14 × 72/360',
      hint: '72° 是整個圓的 1/5',
      values: '直徑＝30 公尺　圓心角＝72°',
      shape: 'sector',
      angle: 72,
    },
    {
      prompt: '半徑 10 公分的扇形面積是 235.5 平方公分，圓心角是多少？',
      answer: 270,
      unit: '度',
      formula: '扇形面積 ÷ 整圓面積 × 360°',
      hint: '先算整圓面積 314，再找扇形所占比例',
      values: '半徑＝10 公分　面積＝235.5 平方公分',
      shape: 'sector',
      angle: 270,
    },
    {
      prompt: '半徑 14 公分的半圓，只有彎曲部分的弧長約是多少？',
      answer: 43.96,
      unit: '公分',
      formula: '半徑 × 2 × 3.14 × 1/2',
      hint: '題目只問弧長，不要加直徑',
      values: '半徑＝14 公分　半圓',
      shape: 'sector',
      angle: 180,
    },
    {
      prompt: '半徑 15 公尺、圓心角 240° 的扇形，面積約是多少？',
      answer: 471,
      unit: '平方公尺',
      formula: '半徑² × 3.14 × 240/360',
      hint: '240° 是整個圓的 2/3',
      values: '半徑＝15 公尺　圓心角＝240°',
      shape: 'sector',
      angle: 240,
    },
  ],
  [
    {
      prompt: '半徑 15 公分、圓心角 120° 的扇形，周長約是多少？',
      answer: 61.4,
      unit: '公分',
      formula: '弧長 ＋ 兩條半徑',
      hint: '先算弧長 31.4，再加 15＋15',
      values: '半徑＝15 公分　圓心角＝120°',
      shape: 'sector',
      angle: 120,
    },
    {
      prompt: '1/4 圓環的外半徑是 12 公分、內半徑是 8 公分，面積約多少？',
      answer: 62.8,
      unit: '平方公分',
      formula: '(外半徑²－內半徑²) × 3.14 × 1/4',
      hint: '先求大圓與小圓面積差，再取 1/4',
      values: '外半徑＝12　內半徑＝8　1/4 圓',
      shape: 'sector',
      angle: 90,
    },
    {
      prompt: '邊長 20 公分的正方形內畫一個最大圓，四個角落共剩多少面積？',
      answer: 86,
      unit: '平方公分',
      formula: '正方形面積－圓面積',
      hint: '最大圓的直徑等於正方形邊長',
      values: '正方形邊長＝20 公分',
      shape: 'circle',
    },
    {
      prompt: '直徑 20 公尺的半圓形花圃，包含直徑的周長約是多少？',
      answer: 51.4,
      unit: '公尺',
      formula: '半圓弧長＋直徑',
      hint: '半圓周長要加上底部直徑',
      values: '直徑＝20 公尺　半圓',
      shape: 'sector',
      angle: 180,
    },
    {
      prompt: '跑道由兩段 20 公尺直線和兩個半徑 7 公尺的半圓組成，一圈多長？',
      answer: 83.96,
      unit: '公尺',
      formula: '兩段直線＋一個整圓周長',
      hint: '兩個半圓合成一個整圓',
      values: '直線各 20 公尺　半圓半徑＝7 公尺',
      shape: 'circle',
    },
  ],
];

const CITY_NPCS = [
  [
    '墨墨館長',
    '故事圖書館館長',
    '沉穩溫柔、喜歡傾聽',
    '把複雜知識整理成清楚的故事',
  ],
  [
    '字芽奶奶',
    '自然溫室照護員',
    '親切樂觀、耐心十足',
    '讓新學會的字詞像花朵一樣發芽',
  ],
  ['阿句師傅', '句子工坊技師', '豪爽可靠、重視步驟', '修好不通順的句子齒輪'],
  [
    '小喻',
    '城市甜點創作者',
    '活潑細心、點子很多',
    '用生活例子做出好懂的比喻蛋糕',
  ],
  [
    '成叔',
    '字詞市場攤車主人',
    '幽默熱情、樂於分享',
    '收藏成語並解說適合使用的情境',
  ],
  [
    '順順郵差',
    '學習城市郵差',
    '積極守信、方向感佳',
    '把任務提示準時送到每個街區',
  ],
  ['探探', '偵探巷小偵探', '好奇敏銳、不輕易放棄', '從線索中找出關鍵證據'],
  [
    '心心醫師',
    '學習能量醫師',
    '溫柔冷靜、善於鼓勵',
    '幫助居民整理情緒並恢復挑戰勇氣',
  ],
  [
    '阿觀爺爺',
    '觀景臺觀察家',
    '博學從容、觀察入微',
    '從不同角度發現資料中的規律',
  ],
  ['聲聲', '城市廣播主持人', '開朗大方、聲音有活力', '用清楚語調分享學習消息'],
  [
    '點點交通員',
    '城市路線引導員',
    '俐落守序、樂於助人',
    '用座標與方向規劃最安全的路線',
  ],
  [
    '問問記者',
    '學習新聞記者',
    '主動好奇、講求證據',
    '提出好問題並查證消息來源',
  ],
  [
    '小策',
    '任務策略顧問',
    '冷靜機靈、擅長規劃',
    '把大任務拆成可以完成的小步驟',
  ],
  [
    '圖圖設計師',
    '城市視覺設計師',
    '富想像力、講究細節',
    '把資訊變成容易閱讀的圖表',
  ],
  ['量量裁縫', '字詞市場裁縫', '精準耐心、追求合身', '熟練使用各種長度與比例'],
  [
    '分分麵包師',
    '城市麵包坊師傅',
    '慷慨踏實、喜歡合作',
    '把材料公平分配成香噴噴的麵包',
  ],
  [
    '芽芽研究員',
    '自然溫室研究員',
    '溫和好奇、熱愛實驗',
    '記錄植物成長與環境變化',
  ],
  [
    '昔昔修復師',
    '時光博物館修復師',
    '沉著細膩、珍惜記憶',
    '修復古老物件並重現歷史線索',
  ],
  [
    '方位船長',
    '城市探索船長',
    '勇敢爽朗、方向感敏銳',
    '用方位和地圖帶領居民探險',
  ],
  [
    '咔啦博士',
    '扭蛋研究所博士',
    '古怪可愛、發明力旺盛',
    '把記憶光點製成城市公仔扭蛋',
  ],
].map((npc, index) => ({
  id: index + 1,
  name: npc[0],
  role: npc[1],
  personality: npc[2],
  talent: npc[3],
}));

const CAPY_POSES = [
  '/assets/capy-pose-peek-left.png',
  '/assets/capy-pose-surprise.png',
  '/assets/capy-pose-wave.png',
];
const MUSIC = {
  map: '/sound/cocoa-and-counting.mp3',
  pineLearn: '/sound/morning-lessons-in-the-pines.mp3',
  pinePractice: '/sound/puzzles-in-the-pine.mp3',
  workshop: '/sound/the-clockwork-workshop.mp3',
  plaza: '/sound/winter-playtime-bells.mp3',
  challenge: '/sound/capybara-sleigh-ride.mp3',
  review: '/sound/cocoa-and-counting.mp3',
  intro: '/sound/intro-christmas-mystery.mp3',
  finale: '/sound/finale-christmas-victory.mp3',
} as const;
const SFX = {
  swing: '/sound/hammer-swing.mp3',
  hit: '/sound/hammer-hit.mp3',
  correct: '/sound/answer-correct.mp3',
  cry: '/sound/capybara-cute-cry.mp3',
  pop: '/sound/capybara-pop.mp3',
  warning: '/sound/countdown-warning.mp3',
  clear: '/sound/level-clear-cheer.mp3',
  gachaSpin: '/sound/gacha-spin.mp3',
  gachaPrize: '/sound/gacha-prize.mp3',
} as const;
const formulaOptions = QUESTIONS.flat().map((q) => q.formula);
const formatAnswer = (n: number) =>
  Number.isInteger(n)
    ? String(n)
    : String(n.toFixed(2).replace(/0+$/, '').replace(/\.$/, ''));
export default function Home() {
  const [phase, setPhase] = useState<Phase>('map');
  const [mode, setMode] = useState<Mode>('learn');
  const [level, setLevel] = useState(1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [combo, setCombo] = useState(0);
  const [time, setTime] = useState(80);
  const [huntTime, setHuntTime] = useState(12);
  const [feedback, setFeedback] = useState('');
  const [hitIndex, setHitIndex] = useState<number | null>(null);
  const [correctHit, setCorrectHit] = useState<number | null>(null);
  const [showWrongHint, setShowWrongHint] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.35);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [wrongItems, setWrongItems] = useState<WrongItem[]>([]);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [awakenedLevels, setAwakenedLevels] = useState<number[]>([]);
  const [perfectLevels, setPerfectLevels] = useState<number[]>([]);
  const [rewardClaims, setRewardClaims] = useState<CertificateTier[]>([]);
  const [gachaSpins, setGachaSpins] = useState(0);
  const [npcCollection, setNpcCollection] = useState<number[]>([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [reviewStreak, setReviewStreak] = useState(0);
  const [studentName, setStudentName] = useState('');
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [showFinale, setShowFinale] = useState(false);
  const [finaleSeen, setFinaleSeen] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [certificatePreview, setCertificatePreview] =
    useState<CertificateTier | null>(null);
  const [previewSpins, setPreviewSpins] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const levelData = LEVELS[level - 1];
  const questionBank = mode === 'challenge' ? CHALLENGE_QUESTIONS : QUESTIONS;
  const question =
    questionBank[level - 1][questionIndex % questionBank[level - 1].length];
  const target = mode === 'challenge' ? 5 : mode === 'learn' ? 5 : 10;
  const searchLimit = mode === 'learn' ? 0 : mode === 'practice' ? 20 : 6;
  const musicTrack = useMemo(() => {
    if (showIntro) return MUSIC.intro;
    if (showFinale) return MUSIC.finale;
    if (phase === 'review') return MUSIC.review;
    if (phase === 'certificate') return MUSIC.challenge;
    if (phase === 'map' || phase === 'briefing' || phase === 'explain')
      return MUSIC.map;
    if (phase === 'result' || mode === 'challenge') return MUSIC.challenge;
    if (level === 1)
      return mode === 'learn' ? MUSIC.pineLearn : MUSIC.pinePractice;
    return level === 2 ? MUSIC.workshop : MUSIC.plaza;
  }, [phase, mode, level, showIntro, showFinale]);
  const certificateReady =
    completedLevels.length === 3 && wrongItems.length === 0;
  const certificateTier: CertificateTier =
    perfectLevels.length === 3 ? 'perfect' : 'formal';
  const reviewItem = wrongItems.length
    ? wrongItems[reviewIndex % wrongItems.length]
    : null;
  const reviewQuestion = reviewItem
    ? (reviewItem.mode === 'challenge' ? CHALLENGE_QUESTIONS : QUESTIONS)[
        reviewItem.level - 1
      ][reviewItem.questionIndex]
    : null;
  const reviewChoices = useMemo(() => {
    if (!reviewItem || !reviewQuestion) return [];
    if (reviewItem.mode === 'learn')
      return [
        reviewQuestion.formula,
        ...formulaOptions
          .filter((f) => f !== reviewQuestion.formula)
          .slice(0, 3),
      ].sort(() => Math.random() - 0.5);
    const a = reviewQuestion.answer;
    return [
      a,
      ...[a * 2, a / 2, a + reviewItem.level * 3.14].map((v) =>
        Number(formatAnswer(v)),
      ),
    ].sort(() => Math.random() - 0.5);
  }, [reviewItem?.key, reviewQuestion]);

  const unlockAudio = useCallback(() => {
    if (audioUnlocked) return;
    setAudioUnlocked(true);
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = musicTrack;
    audio.volume = musicMuted ? 0 : musicVolume;
    void audio.play().catch(() => undefined);
  }, [audioUnlocked, musicTrack, musicMuted, musicVolume]);

  const playSfx = useCallback(
    (src: string, gain = 1) => {
      if (musicMuted) return;
      const sound = new Audio(src);
      sound.volume = Math.min(1, Math.max(0.08, musicVolume * gain));
      void sound.play().catch(() => undefined);
    },
    [musicMuted, musicVolume],
  );

  useEffect(() => {
    const savedVolume = window.localStorage.getItem('capybara-music-volume');
    const savedMuted = window.localStorage.getItem('capybara-music-muted');
    if (savedVolume !== null)
      setMusicVolume(Math.min(1, Math.max(0, Number(savedVolume))));
    if (savedMuted !== null) setMusicMuted(savedMuted === 'true');
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('reset') === '1') {
        Object.keys(window.localStorage)
          .filter((key) => key.startsWith('capybara-'))
          .forEach((key) => window.localStorage.removeItem(key));
        window.history.replaceState({}, '', window.location.pathname);
      }
      setWrongItems(
        JSON.parse(window.localStorage.getItem('capybara-wrong-items') || '[]'),
      );
      const savedCompleted = JSON.parse(
        window.localStorage.getItem('capybara-completed-levels') || '[]',
      );
      setCompletedLevels(savedCompleted);
      setAwakenedLevels(
        JSON.parse(
          window.localStorage.getItem('capybara-awakened-levels') ||
            JSON.stringify(savedCompleted),
        ),
      );
      setPerfectLevels(
        JSON.parse(
          window.localStorage.getItem('capybara-perfect-levels') || '[]',
        ),
      );
      setRewardClaims(
        JSON.parse(
          window.localStorage.getItem('capybara-certificate-rewards') || '[]',
        ),
      );
      setGachaSpins(
        Number(window.localStorage.getItem('capybara-gacha-spins') || '0'),
      );
      const capybaraCollection: number[] = JSON.parse(
        window.localStorage.getItem('capybara-npc-collection') || '[]',
      );
      const cityCollection: number[] = JSON.parse(
        window.localStorage.getItem('learning-city-npc-collection') || '[]',
      );
      setNpcCollection(
        [...new Set([...cityCollection, ...capybaraCollection])].filter(
          (id) => id >= 1 && id <= CITY_NPCS.length,
        ),
      );
      setStudentName(
        window.localStorage.getItem('capybara-student-name') || '',
      );
      setFinaleSeen(
        window.localStorage.getItem('capybara-finale-seen') === 'true',
      );
      const preview = params.get('preview');
      if (preview === 'certificate') setPhase('certificate');
      if (preview === 'certificate-learning') {
        setCertificatePreview('learning');
        setPreviewSpins(0);
        setPhase('certificate');
      }
      if (preview === 'certificate-formal') {
        setCertificatePreview('formal');
        setPreviewSpins(1);
        setPhase('certificate');
      }
      if (preview === 'certificate-perfect') {
        setCertificatePreview('perfect');
        setPreviewSpins(2);
        setPhase('certificate');
      }
      if (preview === 'gacha') {
        setCertificatePreview('perfect');
        setPreviewSpins(2);
        setPhase('certificate');
      }
      if (preview === 'collection') setPhase('collection');
      if (preview === 'finale') setShowFinale(true);
      if (preview === 'intro') setShowIntro(true);
      if (
        !preview &&
        window.localStorage.getItem('capybara-intro-seen') !== 'true'
      )
        setShowIntro(true);
    } catch {
      /* ignore damaged local progress */
    }
    setProgressLoaded(true);
  }, []);

  useEffect(() => {
    if (!progressLoaded) return;
    window.localStorage.setItem(
      'capybara-wrong-items',
      JSON.stringify(wrongItems),
    );
    window.localStorage.setItem(
      'capybara-completed-levels',
      JSON.stringify(completedLevels),
    );
    window.localStorage.setItem(
      'capybara-awakened-levels',
      JSON.stringify(awakenedLevels),
    );
    window.localStorage.setItem(
      'capybara-perfect-levels',
      JSON.stringify(perfectLevels),
    );
    window.localStorage.setItem(
      'capybara-certificate-rewards',
      JSON.stringify(rewardClaims),
    );
    window.localStorage.setItem('capybara-gacha-spins', String(gachaSpins));
    window.localStorage.setItem(
      'capybara-npc-collection',
      JSON.stringify(npcCollection),
    );
    window.localStorage.setItem(
      'learning-city-npc-collection',
      JSON.stringify(npcCollection),
    );
    window.localStorage.setItem('capybara-student-name', studentName);
  }, [
    wrongItems,
    completedLevels,
    awakenedLevels,
    perfectLevels,
    rewardClaims,
    gachaSpins,
    npcCollection,
    studentName,
    progressLoaded,
  ]);

  useEffect(() => {
    window.localStorage.setItem('capybara-music-volume', String(musicVolume));
    window.localStorage.setItem('capybara-music-muted', String(musicMuted));
    const audio = audioRef.current;
    if (audio && audio.src.endsWith(musicTrack))
      audio.volume = musicMuted ? 0 : musicVolume;
  }, [musicVolume, musicMuted, musicTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audioUnlocked || !audio) return;
    if (fadeTimerRef.current !== null)
      window.clearInterval(fadeTimerRef.current);
    const targetVolume = musicMuted ? 0 : musicVolume;
    if (audio.src.endsWith(musicTrack)) {
      audio.volume = targetVolume;
      void audio.play().catch(() => undefined);
      return;
    }
    fadeTimerRef.current = window.setInterval(() => {
      if (audio.volume > 0.05) {
        audio.volume = Math.max(0, audio.volume - 0.05);
        return;
      }
      if (fadeTimerRef.current !== null)
        window.clearInterval(fadeTimerRef.current);
      audio.src = musicTrack;
      audio.volume = 0;
      void audio
        .play()
        .then(() => {
          fadeTimerRef.current = window.setInterval(() => {
            audio.volume = Math.min(targetVolume, audio.volume + 0.05);
            if (audio.volume >= targetVolume && fadeTimerRef.current !== null)
              window.clearInterval(fadeTimerRef.current);
          }, 45);
        })
        .catch(() => undefined);
    }, 45);
    return () => {
      if (fadeTimerRef.current !== null)
        window.clearInterval(fadeTimerRef.current);
    };
  }, [musicTrack, audioUnlocked, musicMuted, musicVolume]);

  useEffect(() => {
    if (phase === 'hunt') playSfx(SFX.pop, 0.7);
  }, [phase, questionIndex, playSfx]);

  useEffect(() => {
    if (phase === 'hunt' && mode !== 'learn' && huntTime === 3)
      playSfx(SFX.warning, 0.8);
  }, [phase, mode, huntTime, playSfx]);

  useEffect(() => {
    if (phase === 'result' && score >= target) {
      playSfx(SFX.clear, 1.15);
      setAwakenedLevels((items) =>
        items.includes(level) ? items : [...items, level].sort(),
      );
      if (mode !== 'learn')
        setCompletedLevels((items) =>
          items.includes(level) ? items : [...items, level].sort(),
        );
      if (mode === 'challenge')
        setPerfectLevels((items) =>
          items.includes(level) ? items : [...items, level].sort(),
        );
    }
  }, [phase, score, target, playSfx, mode, level]);

  useEffect(() => {
    if (
      !progressLoaded ||
      !certificateReady ||
      finaleSeen ||
      (phase !== 'map' && phase !== 'result')
    )
      return;
    const timer = window.setTimeout(
      () => {
        setShowFinale(true);
        playSfx(SFX.clear, 1.15);
      },
      phase === 'result' ? 900 : 250,
    );
    return () => window.clearTimeout(timer);
  }, [certificateReady, finaleSeen, phase, playSfx, progressLoaded]);

  useEffect(() => {
    if (
      !progressLoaded ||
      phase !== 'certificate' ||
      !certificateReady ||
      rewardClaims.includes(certificateTier)
    )
      return;
    setRewardClaims((items) => [...items, certificateTier]);
    setGachaSpins((spins) => spins + (certificateTier === 'perfect' ? 2 : 1));
  }, [certificateReady, certificateTier, phase, progressLoaded, rewardClaims]);

  const closeFinale = useCallback(() => {
    setShowFinale(false);
    setFinaleSeen(true);
    window.localStorage.setItem('capybara-finale-seen', 'true');
  }, []);

  const closeIntro = useCallback(() => {
    setShowIntro(false);
    window.localStorage.setItem('capybara-intro-seen', 'true');
  }, []);

  const answerChoices = useMemo(() => {
    const count = mode === 'challenge' ? 4 : 3;
    if (mode === 'learn')
      return [
        question.formula,
        ...formulaOptions
          .filter((f) => f !== question.formula)
          .sort(() => Math.random() - 0.5)
          .slice(0, count - 1),
      ].sort(() => Math.random() - 0.5);
    const a = question.answer;
    const distractors = [
      a * 2,
      a / 2,
      a + level * 3.14,
      Math.max(1, a - level * 3.14),
      a * 4,
    ]
      .map((v) => Number(formatAnswer(v)))
      .filter((v) => v !== a);
    return [a, ...[...new Set(distractors)].slice(0, count - 1)].sort(
      () => Math.random() - 0.5,
    );
  }, [question, mode, level]);

  const activeHoles = useMemo(
    () =>
      Array.from({ length: levelData.grid ** 2 }, (_, i) => i)
        .sort(() => Math.random() - 0.5)
        .slice(0, answerChoices.length),
    [answerChoices, levelData.grid],
  );

  const resetGame = useCallback(() => {
    setQuestionIndex(0);
    setScore(0);
    setHearts(5);
    setCombo(0);
    setTime(80);
    setIsPaused(false);
    setFeedback('');
    setHitIndex(null);
    setCorrectHit(null);
    setShowWrongHint(false);
    setShowHelp(false);
    setPhase('briefing');
  }, []);

  const startLevel = useCallback((levelId: number) => {
    setLevel(levelId);
    setQuestionIndex(0);
    setScore(0);
    setHearts(5);
    setCombo(0);
    setTime(80);
    setIsPaused(false);
    setFeedback('');
    setHitIndex(null);
    setCorrectHit(null);
    setShowWrongHint(false);
    setShowHelp(false);
    setPhase('briefing');
  }, []);

  useEffect(() => {
    if (phase !== 'hunt' || mode === 'learn' || showWrongHint || isPaused)
      return;
    const tick = window.setInterval(() => {
      setHuntTime((t) => {
        if (t <= 1) {
          setFeedback('卡皮巴拉換了一組答案牌！');
          setQuestionIndex((i) => i + 1);
          setHitIndex(null);
          return searchLimit;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [phase, searchLimit, mode, showWrongHint, isPaused]);

  useEffect(() => {
    if (
      mode !== 'challenge' ||
      (phase !== 'calculate' && phase !== 'hunt') ||
      showWrongHint ||
      isPaused
    )
      return;
    const tick = window.setInterval(
      () =>
        setTime((t) => {
          if (t <= 1) {
            setPhase('result');
            return 0;
          }
          return t - 1;
        }),
      1000,
    );
    return () => clearInterval(tick);
  }, [mode, phase, showWrongHint, isPaused]);

  useEffect(() => {
    const context = (
      document as Document & {
        modelContext?: {
          registerTool: (
            tool: unknown,
            options?: { signal?: AbortSignal },
          ) => void | Promise<void>;
        };
      }
    ).modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    void Promise.resolve(
      context.registerTool(
        {
          name: 'start_math_game',
          title: '開始數學敲敲樂',
          description: '選擇關卡與訓練模式，並在畫面上開始一局遊戲。',
          inputSchema: {
            type: 'object',
            properties: {
              level: { type: 'integer', minimum: 1, maximum: 3 },
              mode: {
                type: 'string',
                enum: ['learn', 'practice', 'challenge'],
              },
            },
            required: ['level', 'mode'],
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false, untrustedContentHint: false },
          execute(input: unknown) {
            const data = input as { level?: number; mode?: Mode };
            if (
              ![1, 2, 3].includes(data.level ?? 0) ||
              !data.mode ||
              !['learn', 'practice', 'challenge'].includes(data.mode)
            )
              throw new Error('level 或 mode 無效');
            setLevel(data.level!);
            setMode(data.mode);
            setQuestionIndex(0);
            setScore(0);
            setHearts(5);
            setCombo(0);
            setTime(80);
            setIsPaused(false);
            setFeedback('');
            setHitIndex(null);
            setCorrectHit(null);
            setShowWrongHint(false);
            setShowHelp(false);
            setPhase('briefing');
            return { status: 'ready', level: data.level, mode: data.mode };
          },
        },
        { signal: lifecycle.signal },
      ),
    ).catch(() => undefined);
    return () => lifecycle.abort();
  }, []);

  const chooseAnswer = (value: number | string, hole: number) => {
    const isCorrect =
      mode === 'learn' ? value === question.formula : value === question.answer;
    playSfx(SFX.swing, 1.05);
    window.setTimeout(() => playSfx(SFX.hit, 0.9), 90);
    if (isCorrect) {
      window.setTimeout(() => playSfx(SFX.correct, 1.05), 180);
      const next = score + 1;
      setScore(next);
      setCombo((c) => c + 1);
      setCorrectHit(hole);
      setFeedback('答對了！卡皮巴拉開心跳起來！');
      window.setTimeout(() => setPhase('explain'), 700);
    } else {
      window.setTimeout(() => playSfx(SFX.cry, 0.9), 170);
      const wrongKey = `${level}-${questionIndex % questionBank[level - 1].length}`;
      setWrongItems((items) =>
        items.some((item) => item.key === `${wrongKey}-${mode}`)
          ? items
          : [
              ...items,
              {
                key: `${wrongKey}-${mode}`,
                level,
                questionIndex: questionIndex % questionBank[level - 1].length,
                mode,
                correctStreak: 0,
              },
            ],
      );
      const next = hearts - 1;
      setHearts(next);
      setCombo(0);
      setHitIndex(hole);
      setFeedback(`再檢查一次：${question.hint}`);
      if (next <= 0) window.setTimeout(() => setPhase('result'), 850);
      else window.setTimeout(() => setShowWrongHint(true), 450);
    }
  };

  const continueAfterExplanation = () => {
    if (score >= target) {
      setPhase('result');
      return;
    }
    setQuestionIndex((i) => i + 1);
    setHitIndex(null);
    setCorrectHit(null);
    setHuntTime(searchLimit);
    setIsPaused(false);
    setFeedback(
      mode === 'learn'
        ? '看題目，敲出正確公式！'
        : '看題目，敲出正確數字答案！',
    );
    setPhase('hunt');
  };

  const answerReview = (value: number | string) => {
    if (!reviewItem || !reviewQuestion || reviewFeedback) return;
    const correct =
      reviewItem.mode === 'learn'
        ? value === reviewQuestion.formula
        : value === reviewQuestion.answer;
    playSfx(SFX.swing, 0.8);
    window.setTimeout(() => playSfx(correct ? SFX.correct : SFX.cry, 0.9), 100);
    if (!correct) {
      setReviewStreak(0);
      setReviewFeedback(`再想想：${reviewQuestion.hint}`);
      window.setTimeout(() => {
        setReviewFeedback('');
        setReviewIndex((i) => i + 1);
      }, 1400);
      return;
    }
    const nextStreak = reviewStreak + 1;
    setReviewStreak(nextStreak);
    setReviewFeedback(
      nextStreak >= 2
        ? '連續答對兩道不同錯題，修煉成功！'
        : '第一題答對！下一道不同錯題也要答對。',
    );
    setWrongItems((items) =>
      items.filter((item) => item.key !== reviewItem.key),
    );
    window.setTimeout(() => setReviewFeedback(''), 1100);
  };

  return (
    <main className="game-shell" onPointerDown={unlockAudio}>
      <audio ref={audioRef} loop preload="auto" />
      {(showIntro || showFinale) && !audioUnlocked && (
        <button
          type="button"
          className="movie-audio-start"
          onClick={unlockAudio}
        >
          <Volume2 /> {showIntro ? '開始聖誕冒險' : '播放勝利慶典'}
        </button>
      )}
      <div className="snow" aria-hidden="true" />
      {phase === 'map' ? (
        <section className="map-screen home-screen">
          <header className="brand-bar">
            <div>
              <span className="eyebrow">圓圓村的聖誕任務</span>
              <h1>卡皮巴拉數學敲敲樂</h1>
            </div>
            <div className="map-actions">
              <Button variant="outline" onClick={() => setPhase('collection')}>
                <House /> 居民收藏館 <b>{new Set(npcCollection).size}/20</b>
              </Button>
              <Button variant="outline" onClick={() => setShowIntro(true)}>
                <BookOpen /> 重看片頭
              </Button>
              {wrongItems.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setReviewIndex(0);
                    setReviewStreak(0);
                    setReviewFeedback('');
                    setPhase('review');
                  }}
                >
                  <House /> 錯題小雪屋 <b>{wrongItems.length}</b>
                </Button>
              )}
              {certificateReady && (
                <Button variant="outline" onClick={() => setShowFinale(true)}>
                  <Star /> 重播過關影片
                </Button>
              )}
              <Button
                variant="outline"
                disabled={!certificateReady}
                onClick={() => certificateReady && setPhase('certificate')}
                title={
                  certificateReady
                    ? '查看已解鎖的過關證書'
                    : completedLevels.length === 3
                      ? '請先完成錯題小雪屋，才能領取證書'
                      : '三關正式過關後才能領取證書'
                }
              >
                <Award />{' '}
                {certificateReady
                  ? certificateTier === 'perfect'
                    ? '完美過關證書'
                    : '正式過關證書'
                  : '證書尚未解鎖'}
              </Button>
              <div className="star-total">
                <Star fill="currentColor" />{' '}
                {perfectLevels.length === 3
                  ? '完美過關'
                  : `${completedLevels.length} / 3`}
              </div>
            </div>
          </header>
          <div
            className={`forest-map-stage ${awakenedLevels.length === 3 ? 'village-celebration' : ''}`}
            style={{
              backgroundImage: "url('/assets/forest-world-map-v2.png')",
            }}
          >
            <aside className="professor-card map-professor">
              <img src="/assets/professor.webp" alt="戴著圓眼鏡的水豚博士" />
              <div>
                <b>水豚博士</b>
                <p>沿著雪地小路，挑選今天的公式任務！</p>
                <Button onClick={() => setShowHelp(true)} variant="outline">
                  <BookOpen /> 操作說明
                </Button>
              </div>
            </aside>
            <div className="map-progress-effects" aria-hidden="true">
              {awakenedLevels.includes(1) && (
                <div className="region-awake awake-1">
                  <span>✦　🎄　✦</span>
                  <b>松林燈火點亮</b>
                </div>
              )}
              {awakenedLevels.includes(2) && (
                <div className="region-awake awake-2">
                  <span>🎁　✦　🎀</span>
                  <b>工坊開始運轉</b>
                </div>
              )}
              {awakenedLevels.includes(3) && (
                <div className="region-awake awake-3">
                  <span>★　✨　★</span>
                  <b>星光廣場甦醒</b>
                </div>
              )}
            </div>
            {awakenedLevels.length === 3 && (
              <div className="village-clear-banner">
                <Star fill="currentColor" /> 三區全部甦醒・聖誕慶典開始！{' '}
                <Star fill="currentColor" />
              </div>
            )}
            <div className="level-path forest-regions">
              {LEVELS.map((l) => {
                const awakened = awakenedLevels.includes(l.id);
                const mastered = completedLevels.includes(l.id);
                const perfect = perfectLevels.includes(l.id);
                const status = perfect
                  ? '完美過關'
                  : mastered
                    ? '正式過關'
                    : awakened
                      ? '學習通過'
                      : '';
                return (
                  <button
                    key={l.id}
                    className={`level-marker marker-${l.id} ${awakened ? 'completed' : ''} ${perfect ? 'perfect-clear' : ''}`}
                    onClick={() => startLevel(l.id)}
                    aria-label={`進入第 ${l.id} 關 ${l.name}`}
                  >
                    <span>{awakened ? (perfect ? '★' : '✓') : l.id}</span>
                    <b>{l.name}</b>
                    <small>
                      {awakened
                        ? `${status}・點擊再挑戰`
                        : `點擊闖關・${l.focus}`}
                    </small>
                    {awakened && <em>{status}</em>}
                  </button>
                );
              })}
            </div>
            {wrongItems.length > 0 && (
              <button
                className="wrong-hut-marker"
                onClick={() => {
                  setReviewIndex(0);
                  setReviewStreak(0);
                  setReviewFeedback('');
                  setPhase('review');
                }}
              >
                <img
                  src="/assets/wrong-answer-training-cabin.png"
                  alt="隱藏在積雪森林裡、閃著金光的錯題修煉小木屋"
                />
                <span className="hut-sparkles" aria-hidden="true">
                  ✦　✧　✦
                </span>
                <span className="hut-label">
                  <b>
                    <House /> 錯題小雪屋
                  </b>
                  <small>深山修煉中・還有 {wrongItems.length} 題</small>
                </span>
              </button>
            )}
          </div>
          <section className="mode-dock">
            <div className="mode-copy">
              <span>闖關步驟</span>
              <h2>① 選模式　② 點主題圖</h2>
              <p>選好下方模式後，直接點主地圖上的關卡開始冒險。</p>
            </div>
            <div className="mode-cards">
              {(Object.keys(MODES) as Mode[]).map((m) => (
                <button
                  key={m}
                  className={`mode-card ${mode === m ? 'active' : ''}`}
                  style={{ '--mode': MODES[m].color } as React.CSSProperties}
                  onClick={() => setMode(m)}
                >
                  <b>{MODES[m].name}</b>
                  <span>{MODES[m].ribbon}</span>
                </button>
              ))}
            </div>
            <label className="player-name">
              <span>冒險者姓名</span>
              <input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="輸入姓名"
                maxLength={20}
              />
              <small>證書會自動帶入</small>
            </label>
          </section>
        </section>
      ) : phase === 'collection' ? (
        <ResidentCollection
          collection={npcCollection}
          onBack={() => setPhase('map')}
        />
      ) : phase === 'review' ? (
        <ReviewHut
          items={wrongItems}
          item={reviewItem}
          question={reviewQuestion}
          choices={reviewChoices}
          feedback={reviewFeedback}
          streak={reviewStreak}
          onAnswer={answerReview}
          onBack={() => setPhase('map')}
        />
      ) : phase === 'certificate' ? (
        <Certificate
          studentName={studentName}
          onNameChange={setStudentName}
          tier={certificatePreview ?? certificateTier}
          spins={previewSpins ?? gachaSpins}
          collection={npcCollection}
          onSpendSpin={() =>
            previewSpins !== null
              ? setPreviewSpins((v) => Math.max(0, (v ?? 0) - 1))
              : setGachaSpins((v) => Math.max(0, v - 1))
          }
          onCollect={(id) => setNpcCollection((ids) => [...ids, id])}
          playSfx={playSfx}
          onBack={() => {
            setCertificatePreview(null);
            setPreviewSpins(null);
            setPhase('map');
          }}
        />
      ) : (
        <section className="play-screen">
          <header className="play-header">
            <Button
              variant="outline"
              size="icon-lg"
              onClick={() => setPhase('map')}
              aria-label="回主地圖"
            >
              <ArrowLeft />
            </Button>
            <div className="level-title">
              <span>
                第 {level} 關・{MODES[mode].name}
              </span>
              <b>{levelData.name}</b>
            </div>
            <div className="hud">
              <span className="hearts">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Heart
                    key={i}
                    fill={i < hearts ? 'currentColor' : 'transparent'}
                    className={i < hearts ? '' : 'lost'}
                  />
                ))}
              </span>
              <span>
                <Clock3 />{' '}
                {mode === 'challenge' && isPaused
                  ? '暫停'
                  : mode === 'challenge'
                    ? time
                    : mode === 'learn'
                      ? '∞'
                      : huntTime}
              </span>
              <span>
                <Target /> {score}/{target}
              </span>
              <span className="combo">×{Math.max(1, combo)}</span>
              {mode === 'challenge' && phase === 'hunt' && (
                <Button
                  className="challenge-pause-button"
                  variant="outline"
                  onClick={() => setIsPaused((v) => !v)}
                  aria-pressed={isPaused}
                >
                  {isPaused ? <Play /> : <Pause />}
                  {isPaused ? '繼續作答' : '暫停計算'}
                </Button>
              )}
            </div>
          </header>
          {phase === 'briefing' && (
            <Briefing
              mode={mode}
              level={levelData}
              onStart={() => {
                setHuntTime(searchLimit);
                setFeedback(
                  mode === 'learn'
                    ? '看題目，敲出正確公式！'
                    : '看題目，敲出正確數字答案！',
                );
                setPhase('hunt');
              }}
              onBack={() => setPhase('map')}
            />
          )}
          {phase === 'hunt' && (
            <div className="game-layout">
              <aside className="question-panel formula-mission">
                <div className="question-number">
                  題目 {score + 1} / {target}
                </div>
                <div className="geometry-figure">
                  <div
                    className={`geometry-shape ${question.shape}`}
                    style={
                      question.shape === 'sector'
                        ? ({
                            '--angle': `${question.angle ?? 90}deg`,
                          } as React.CSSProperties)
                        : undefined
                    }
                  />
                  <span>{question.values}</span>
                </div>
                <h2>{question.prompt}</h2>
                <div className="mission-callout">
                  <Target />
                  <div>
                    <b>
                      {mode === 'learn'
                        ? '敲出正確公式！'
                        : '敲出正確數字答案！'}
                    </b>
                    <p>
                      {mode === 'learn'
                        ? '學習模式不用計算數字，三關都練習辨認公式。'
                        : '看清楚每隻卡皮巴拉舉起的數字答案牌。'}
                    </p>
                  </div>
                </div>
                {mode === 'learn' && (
                  <div className="hint-card">
                    <Snowflake /> 不限時間，仔細看清楚每張公式牌。
                  </div>
                )}
                {mode === 'practice' && (
                  <div className="hint-card">
                    <Clock3 /> 每題有 20 秒，可隨時提早作答！
                  </div>
                )}
                {mode === 'challenge' && (
                  <div className="hint-card challenge-note">
                    <Clock3 /> 每關 5 題；需要紙筆計算時，可按「暫停計算」。
                  </div>
                )}
              </aside>
              <section
                className={`arena-panel ${isPaused ? 'challenge-paused' : ''}`}
              >
                <div className="arena-top">
                  <div>
                    <span>{levelData.scene}</span>
                    <b>
                      {levelData.grid} × {levelData.grid}{' '}
                      {mode === 'learn' ? '公式' : '數字答案'}雪洞
                    </b>
                  </div>
                  <div className="hunt-clock">
                    <Clock3 />{' '}
                    {mode === 'learn'
                      ? '不限時'
                      : isPaused
                        ? '計算暫停中'
                        : `${huntTime} 秒`}
                  </div>
                </div>
                {isPaused && (
                  <div className="pause-study-card">
                    <Pause />
                    <h3>計算時間已暫停</h3>
                    <p>慢慢在紙上完成計算，準備好後按「繼續作答」。</p>
                    <Button
                      className="ready-button"
                      onClick={() => setIsPaused(false)}
                    >
                      <Play /> 繼續作答
                    </Button>
                  </div>
                )}
                <div className={`hole-grid grid-${levelData.grid}`}>
                  {Array.from({ length: levelData.grid ** 2 }, (_, hole) => {
                    const idx = activeHoles.indexOf(hole);
                    const value = answerChoices[idx];
                    const active = idx >= 0;
                    const pose = idx >= 0 ? idx % CAPY_POSES.length : 0;
                    const image =
                      correctHit === hole
                        ? '/assets/capy-happy.webp'
                        : hitIndex === hole
                          ? '/assets/capy-hit.webp'
                          : CAPY_POSES[pose];
                    const label =
                      typeof value === 'number' ? formatAnswer(value) : value;
                    return (
                      <button
                        key={hole}
                        className={`snow-hole ${active ? 'active' : ''} ${hitIndex === hole ? 'hit' : ''} ${correctHit === hole ? 'correct' : ''}`}
                        onClick={() =>
                          active &&
                          !isPaused &&
                          correctHit === null &&
                          chooseAnswer(value, hole)
                        }
                        disabled={!active || isPaused}
                      >
                        {active && (
                          <span className={`capy peeking-capy pose-${pose}`}>
                            <img
                              src={image}
                              alt={`舉著${mode === 'learn' ? '公式' : '數字答案'}牌、從洞口探頭探腦的卡皮巴拉`}
                            />
                            <span
                              className={`answer-card pose-${pose} ${mode === 'learn' ? 'formula-card' : ''}`}
                            >
                              {label}
                            </span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div
                  className={`feedback ${feedback.includes('答對') ? 'good' : ''}`}
                >
                  {isPaused
                    ? '倒數與答案牌都已暫停，請安心計算。'
                    : feedback ||
                      (mode === 'learn'
                        ? '看題目，敲出正確公式！'
                        : '看題目，敲出正確數字答案！')}
                </div>
                <Progress value={(score / target) * 100} />
              </section>
            </div>
          )}
          {phase === 'explain' && (
            <Explanation
              question={question}
              score={score}
              target={target}
              onNext={continueAfterExplanation}
            />
          )}
          {phase === 'result' && (
            <Result
              won={score >= target}
              score={score}
              target={target}
              hearts={hearts}
              onRetry={resetGame}
              onMap={() => setPhase('map')}
            />
          )}
        </section>
      )}
      {showIntro && <IntroMovie onClose={closeIntro} playing={audioUnlocked} />}
      {showFinale && (
        <FinaleMovie onClose={closeFinale} playing={audioUnlocked} />
      )}
      {showHelp && <HelpOverlay onClose={() => setShowHelp(false)} />}
      {showWrongHint && (
        <WrongHint
          hint={question.hint}
          onClose={() => {
            setShowWrongHint(false);
            setHitIndex(null);
            setHuntTime(searchLimit);
            setFeedback(
              mode === 'learn'
                ? '再看一次題目，找出正確公式！'
                : '再看一次題目，找出正確數字答案！',
            );
          }}
        />
      )}
      <div className="audio-controls" aria-label="遊戲聲音控制">
        <Music aria-hidden="true" />
        <button
          type="button"
          onClick={() => setMusicMuted((v) => !v)}
          aria-label={musicMuted ? '開啟遊戲聲音' : '關閉遊戲聲音'}
        >
          {musicMuted ? <VolumeX /> : <Volume2 />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={musicVolume}
          onChange={(e) => {
            setMusicVolume(Number(e.target.value));
            setMusicMuted(false);
          }}
          aria-label="遊戲聲音音量"
        />
      </div>
    </main>
  );
}

function ReviewHut({
  items,
  item: current,
  question,
  choices,
  feedback,
  streak,
  onAnswer,
  onBack,
}: {
  items: WrongItem[];
  item: WrongItem | null;
  question: Question | null;
  choices: (number | string)[];
  feedback: string;
  streak: number;
  onAnswer: (value: number | string) => void;
  onBack: () => void;
}) {
  return (
    <section className="review-screen">
      <header className="play-header">
        <Button
          variant="outline"
          size="icon-lg"
          onClick={onBack}
          aria-label="回主地圖"
        >
          <ArrowLeft />
        </Button>
        <div className="level-title">
          <span>圓圓村複習站</span>
          <b>錯題小雪屋</b>
        </div>
        <div className="review-count">
          <House /> 尚有 {items.length} 題・連勝 {Math.min(streak, 2)}/2
        </div>
      </header>
      <div className="review-cabin">
        <img src="/assets/professor.webp" alt="陪伴訂正的卡皮巴拉博士" />
        <div className="review-paper">
          {!question || !current ? (
            <div className="review-empty">
              <CheckCircle2 />
              <h2>錯題全部訂正完成！</h2>
              <p>
                小雪屋已經清空。每一道錯題都只作答一次，不會重複按同一題累計。回到主地圖繼續完成三關，就能解鎖過關證書。
              </p>
              <Button className="ready-button" onClick={onBack}>
                回主地圖
              </Button>
            </div>
          ) : (
            <>
              <span className="eyebrow">
                第 {current.level} 關錯題・不同題目連勝 {Math.min(streak, 2)}/2
              </span>
              <h2>{question.prompt}</h2>
              <p className="review-values">{question.values}</p>
              <div className="review-choices">
                {choices.map((choice, index) => (
                  <button
                    key={`${choice}-${index}`}
                    onClick={() => onAnswer(choice)}
                    disabled={!!feedback}
                  >
                    {typeof choice === 'number' ? formatAnswer(choice) : choice}
                  </button>
                ))}
              </div>
              <div
                className={`review-feedback ${feedback.includes('成功') || feedback.includes('答對') ? 'good' : ''}`}
              >
                {feedback ||
                  '每題只作答一次；連續答對兩道不同錯題即完成連勝修煉。'}
              </div>
              <p className="review-hint">
                <b>博士提示：</b>
                {question.hint}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function ResidentCollection({
  collection,
  onBack,
}: {
  collection: number[];
  onBack: () => void;
}) {
  const unique = new Set(collection);
  return (
    <section className="resident-collection-screen">
      <header className="collection-hero">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft /> 回圓圓村
        </Button>
        <div>
          <span className="eyebrow">跨遊戲共同收藏</span>
          <h1>學習城市居民收藏館</h1>
          <p>
            已收藏 {unique.size}/20 位居民。這裡會合併「比與比值」與「卡皮巴拉數學敲敲樂」抽到的公仔。
          </p>
        </div>
        <span className="collection-city" aria-hidden="true">🏙️</span>
      </header>
      <nav className="collection-game-links" aria-label="可以獲得居民公仔的遊戲">
        <button type="button" onClick={onBack}>🎄 回味卡皮巴拉數學敲敲樂</button>
        <a href="https://kc03162003.github.io/6A-5_exam/">🌞 前往比與比值・陽光遊戲鎮</a>
      </nav>
      <p className="collection-storage-note">
        收藏保存在這台裝置的瀏覽器中；兩款遊戲位於同一個 GitHub Pages 網域時會自動互通。
      </p>
      <div className="resident-grid">
        {CITY_NPCS.map((npc) => {
          const owned = unique.has(npc.id);
          const panel = (npc.id - 1) % 10;
          const col = panel % 5;
          const row = Math.floor(panel / 5);
          return (
            <article key={npc.id} className={`resident-card ${owned ? 'owned' : 'locked'}`}>
              <div
                className="resident-figure"
                style={{
                  backgroundImage: `url('gacha/${npc.id <= 10 ? 'npc-figurines-01-10' : 'npc-figurines-11-20'}.png')`,
                  backgroundPosition: `${col * 25}% ${row * 100}%`,
                }}
              />
              <small>NPC {String(npc.id).padStart(2, '0')}</small>
              <h3>{owned ? npc.name : '尚未相遇'}</h3>
              <b>{owned ? npc.role : '到遊戲中轉動扭蛋解鎖'}</b>
              {owned && <p>{npc.personality}</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Certificate({
  studentName,
  onNameChange,
  tier,
  spins,
  collection,
  onSpendSpin,
  onCollect,
  playSfx,
  onBack,
}: {
  studentName: string;
  onNameChange: (name: string) => void;
  tier: CertificateTier;
  spins: number;
  collection: number[];
  onSpendSpin: () => void;
  onCollect: (id: number) => void;
  playSfx: (src: string, gain?: number) => void;
  onBack: () => void;
}) {
  const date = new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
  const code = `CM-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-123`;
  const perfect = tier === 'perfect';
  const learning = tier === 'learning';
  const tierLabel = learning ? '學習通過' : perfect ? '完美過關' : '正式過關';
  return (
    <section
      className={`certificate-screen certificate-page ${learning ? 'learning-certificate' : perfect ? 'perfect-certificate' : 'formal-certificate'}`}
    >
      <div className="certificate-toolbar">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft /> 回主地圖
        </Button>
        <label>
          學生姓名
          <input
            value={studentName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="請輸入姓名"
            maxLength={20}
          />
        </label>
        <Button className="ready-button" onClick={() => window.print()}>
          <Printer /> 列印證書
        </Button>
      </div>
      <article className="certificate extravagant">
        <div className="cert-bunting" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="cert-fireworks firework-a" aria-hidden="true">
          ✦ ✧ ★ ✧ ✦
        </div>
        <div className="cert-fireworks firework-b" aria-hidden="true">
          ★ ✦ ✧ ✦ ★
        </div>
        <div className="cert-snow snow-a">❄</div>
        <div className="cert-snow snow-b">❄</div>
        <div className="cert-gift gift-a" aria-hidden="true">
          🎁
        </div>
        <div className="cert-gift gift-b" aria-hidden="true">
          🎄
        </div>
        <div className="certificate-heading">
          <div className="certificate-hero">
            <div className="capy-medal">
              <img src="/assets/capy-happy.webp" alt="開心的卡皮巴拉勇者隊長" />
              <span>
                {learning
                  ? '公式學習認證'
                  : perfect
                    ? '完美挑戰認證'
                    : '正式熟練認證'}
              </span>
            </div>
          </div>
          <div className="certificate-copy">
            <div className="cert-stars">★　✦　★　✦　★</div>
            <div className="certificate-ribbon">
              {learning
                ? '聖誕數學學習勇者'
                : perfect
                  ? '聖誕數學完美勇者'
                  : '聖誕數學熟練勇者'}
            </div>
            <div className="certificate-seal">
              <Award />
            </div>
            <span>
              圓圓村聖誕數學學院・
              {learning ? '學習認證' : perfect ? '最高榮譽' : '正式認證'}
            </span>
            <h2>
              {learning
                ? '學習通過鼓勵證書'
                : perfect
                  ? '完美過關榮耀證書'
                  : '正式過關勇者證書'}
            </h2>
            <p className="certificate-name">
              隆重頒發給 <b>{studentName.trim() || '＿＿＿＿＿＿'}</b> 同學
            </p>
            <p>
              {learning
                ? '你已完成三區公式學習，能辨認圓與扇形的重要公式與解題方向！'
                : perfect
                  ? '你完成三區全新的高難度挑戰題，展現卓越的計算、推理與反應能力！'
                  : '你已完成三區熟練訓練，能正確運用圓與扇形公式解決問題！'}
            </p>
          </div>
        </div>
        <div className="cert-quest-title">
          <span>勇者聖誕冒險路線</span>
          <b>三區全部{tierLabel}</b>
        </div>
        <div className="cert-adventure">
          <div className="quest-stop pine">
            <img src="/assets/level-round-pine.png" alt="圓圓松林" />
            <strong>圓圓松林</strong>
            <small>圓周長・圓面積</small>
            <em>{perfect ? '完美之星' : '公式之星'}</em>
          </div>
          <div className="quest-path">✦ ✦ ✦</div>
          <div className="quest-stop workshop">
            <img src="/assets/level-sector-workshop.png" alt="扇形禮物工坊" />
            <strong>扇形禮物工坊</strong>
            <small>弧長・扇形面積</small>
            <em>{learning ? '理解之星' : perfect ? '完美之星' : '計算之星'}</em>
          </div>
          <div className="quest-path">✦ ✦ ✦</div>
          <div className="quest-stop plaza">
            <img src="/assets/level-starlight-plaza.png" alt="星光幾何廣場" />
            <strong>星光幾何廣場</strong>
            <small>扇形周長・綜合題</small>
            <em>{learning ? '學習之星' : perfect ? '完美之星' : '解題之星'}</em>
          </div>
        </div>
        <div className="certificate-skills">
          <div>
            <b>❶</b>公式辨認小勇者<small>熟悉圓與扇形的重要公式</small>
          </div>
          <div>
            <b>❷</b>
            {learning ? '解題步驟探索家' : '精準計算冒險家'}
            <small>
              {learning
                ? '知道先找什麼、再使用哪個公式'
                : '能運用角度比例完成計算'}
            </small>
          </div>
          <div>
            <b>❸</b>
            {learning
              ? '勇敢學習小達人'
              : perfect
                ? '高難度挑戰王者'
                : '勇敢訂正守護者'}
            <small>
              {learning
                ? '完成三區學習任務'
                : perfect
                  ? '完成全新綜合與逆推題'
                  : '清空錯題並完成全部訂正'}
            </small>
          </div>
        </div>
        <div className="cert-hero-parade">
          <div className="parade-crown">
            👑{' '}
            {learning
              ? '圓圓村公式學習勇者'
              : perfect
                ? '圓圓村完美數學英雄'
                : '圓圓村正式數學勇者'}{' '}
            👑
          </div>
          <img
            src="/assets/certificate-capybara-santa-parade.png"
            alt="卡皮巴拉聖誕老人與卡皮巴拉勇者隊一起歡呼"
          />
          <span>卡皮巴拉聖誕老人親自授勳</span>
        </div>
        <p className="certificate-standard">
          認證標準：
          {learning
            ? '三關皆完成學習模式，熟悉公式與解題步驟。'
            : perfect
              ? '三關皆以挑戰模式完美過關，並完成錯題小雪屋全部訂正。'
              : '三關皆至少以熟練模式正式過關，並完成錯題小雪屋全部訂正。'}
        </p>
        <footer>
          <div>
            <b>{date}</b>
            <small>完成日期</small>
          </div>
          <div>
            <b>
              {code}-{learning ? 'L' : perfect ? 'P' : 'F'}
            </b>
            <small>勇者證書編號</small>
          </div>
        </footer>
        <div className="cert-snowbank" aria-hidden="true">
          <span>❄</span>
          <b>聖誕數學冒險・{tierLabel}！</b>
          <span>❄</span>
        </div>
      </article>
      {!learning && (
        <GachaMachine
          spins={spins}
          collection={collection}
          onSpendSpin={onSpendSpin}
          onCollect={onCollect}
          playSfx={playSfx}
        />
      )}
    </section>
  );
}

function GachaMachine({
  spins,
  collection,
  onSpendSpin,
  onCollect,
  playSfx,
}: {
  spins: number;
  collection: number[];
  onSpendSpin: () => void;
  onCollect: (id: number) => void;
  playSfx: (src: string, gain?: number) => void;
}) {
  const [prize, setPrize] = useState<(typeof CITY_NPCS)[number] | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const draw = () => {
    if (spinning || spins <= 0) return;
    setPrize(null);
    setDuplicate(false);
    setSpinning(true);
    playSfx(SFX.gachaSpin, 1.1);
    window.setTimeout(() => {
      const next = CITY_NPCS[Math.floor(Math.random() * CITY_NPCS.length)];
      setDuplicate(collection.includes(next.id));
      setPrize(next);
      onSpendSpin();
      onCollect(next.id);
      setSpinning(false);
      playSfx(SFX.gachaPrize, 1.15);
    }, 1800);
  };
  const panel = prize ? (prize.id - 1) % 10 : 0,
    col = panel % 5,
    row = Math.floor(panel / 5);
  return (
    <section className="certificate-gacha">
      <span className="eyebrow">證書勇者專屬獎勵</span>
      <h2>學習城市 NPC 扭蛋機</h2>
      <p>
        剩餘扭蛋機會：<b>{spins}</b> 次・已收藏{' '}
        <b>{new Set(collection).size}</b> / 20 位居民
      </p>
      <div className={`approved-gacha ${spinning ? 'spin' : ''}`}>
        <img
          src="gacha/learning-city-gacha-machine.png"
          alt="黃色學習城市扭蛋機"
        />
        <span>
          {spinning
            ? '扭蛋轉動中…'
            : prize
              ? '公仔出現了！'
              : spins > 0
                ? '按下按鈕轉動扭蛋'
                : '本次獎勵已領完'}
        </span>
      </div>
      {prize && (
        <div className="npc-reveal">
          <div
            className="npc-figure"
            style={{
                  backgroundImage: `url('gacha/${prize.id <= 10 ? 'npc-figurines-01-10' : 'npc-figurines-11-20'}.png')`,
              backgroundPosition: `${col * 25}% ${row * 100}%`,
            }}
          />
          <div>
            <small>NPC {String(prize.id).padStart(2, '0')}</small>
            <h3>{prize.name}</h3>
            <b>{prize.role}</b>
            <dl>
              <dt>個性</dt>
              <dd>{prize.personality}</dd>
              <dt>專長</dt>
              <dd>{prize.talent}</dd>
            </dl>
            <p>
              {duplicate ? '抽到已收藏角色，這次相遇也已記錄在' : '公仔已加入'}
              <a className="collection-inline-link" href="?preview=collection">
                居民收藏
              </a>
              ！
            </p>
          </div>
        </div>
      )}
      <Button
        className="ready-button gacha-handle"
        onClick={draw}
        disabled={spinning || spins <= 0}
      >
        {spinning
          ? '扭蛋正在旋轉…'
          : spins > 0
            ? `轉動扭蛋（剩餘 ${spins} 次）`
            : '扭蛋機會已用完'}
      </Button>
      <small className="gacha-rule">
        正式過關證書首次解鎖 1 次；完美過關證書首次解鎖 2
        次。重複過關不會增加次數。
      </small>
    </section>
  );
}

function IntroMovie({
  onClose,
  playing,
}: {
  onClose: () => void;
  playing: boolean;
}) {
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(onClose, 15000);
    return () => window.clearTimeout(timer);
  }, [onClose, playing]);
  return (
    <div
      className={`finale-movie intro-movie ${playing ? '' : 'movie-waiting'}`}
      role="dialog"
      aria-modal="true"
      aria-label="卡皮巴拉數學敲敲樂片頭故事"
    >
      <button className="finale-skip" onClick={onClose}>
        跳過故事 ×
      </button>
      <div className="intro-progress" />
      <section className="intro-scene intro-one">
        <img src="/assets/forest-world-map-v2.png" alt="原本閃耀的圓圓村" />
        <div>
          <span>很久很久以前……</span>
          <h2>
            圓圓村的聖誕星光
            <br />
            突然熄滅了
          </h2>
          <p>
            三顆守護數學智慧的星星，
            <br />
            散落在白雪森林深處。
          </p>
        </div>
      </section>
      <section className="intro-scene intro-two">
        <img src="/assets/professor.webp" alt="尋找勇者的卡皮巴拉博士" />
        <div>
          <span>卡皮巴拉博士發出召集令</span>
          <h2>
            只有懂得圓與扇形的勇者，
            <br />
            才能找回星光！
          </h2>
          <p>
            公式、計算與勇敢訂正，
            <br />
            將成為冒險中最強大的力量。
          </p>
        </div>
      </section>
      <section className="intro-scene intro-three">
        <img
          src="/assets/certificate-capybara-santa-parade.png"
          alt="等待出發的卡皮巴拉勇者隊"
        />
        <div>
          <span>現在，冒險就要開始</span>
          <h2>
            前往三大區域，
            <br />
            喚醒圓圓村的聖誕節！
          </h2>
          <Button className="ready-button" onClick={onClose}>
            接受聖誕數學任務
          </Button>
        </div>
      </section>
    </div>
  );
}

function FinaleMovie({
  onClose,
  playing,
}: {
  onClose: () => void;
  playing: boolean;
}) {
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(onClose, 12000);
    return () => window.clearTimeout(timer);
  }, [onClose, playing]);
  return (
    <div
      className={`finale-movie ${playing ? '' : 'movie-waiting'}`}
      role="dialog"
      aria-modal="true"
      aria-label="三關全過關慶祝影片"
    >
      <button className="finale-skip" onClick={onClose}>
        跳過影片 ×
      </button>
      <div className="finale-progress" />
      <div className="finale-confetti" aria-hidden="true">
        ✦　★　❄　🎊　✧　★　❄　🎊
      </div>
      <section className="finale-scene finale-one">
        <img
          src="/assets/forest-world-map-v2.png"
          alt="三大區域全部點亮的圓圓村"
        />
        <div>
          <span>三大區域全部甦醒</span>
          <h2>圓圓村的聖誕星光回來了！</h2>
        </div>
      </section>
      <section className="finale-scene finale-two">
        <img
          src="/assets/certificate-capybara-santa-parade.png"
          alt="卡皮巴拉聖誕老人與勇者隊歡呼"
        />
        <div>
          <span>卡皮巴拉勇者隊集結</span>
          <h2>數學超級勇者誕生！</h2>
        </div>
      </section>
      <section className="finale-scene finale-three">
        <div className="hero-radiance" aria-hidden="true">
          ✦　★　✧　★　✦
        </div>
        <img
          src="/assets/capy-happy.webp"
          alt="被金色勇者光芒包圍、開心慶祝的卡皮巴拉"
        />
        <div>
          <span>聖誕冒險任務完成</span>
          <h2>勇者榮耀證書正式解鎖！</h2>
          <Button className="ready-button" onClick={onClose}>
            領取我的證書
          </Button>
        </div>
      </section>
    </div>
  );
}

function Briefing({
  mode,
  level,
  onStart,
  onBack,
}: {
  mode: Mode;
  level: (typeof LEVELS)[number];
  onStart: () => void;
  onBack: () => void;
}) {
  const formulaMode = mode === 'learn';
  return (
    <div className="briefing">
      <img src="/assets/professor.webp" alt="水豚博士" />
      <div className="speech">
        <span>{MODES[mode].name}</span>
        <h2>{level.name}任務說明</h2>
        <p>
          {formulaMode
            ? '學習模式只練公式辨認，不需要算出數字答案。'
            : mode === 'challenge'
              ? '挑戰模式使用全新的高難度題目，包含逆推、多步驟與複合圖形。'
              : MODES[mode].desc}
        </p>
        <ol>
          <li>
            {mode === 'challenge'
              ? '讀懂全新的綜合題，先在紙上完成多步驟計算。'
              : '先看題目，辨認要找的是周長、面積或弧長。'}
          </li>
          <li>
            只有舉著{formulaMode ? '公式' : '數字答案'}牌的卡皮巴拉會探出頭。
          </li>
          <li>
            直接敲擊舉著正確{formulaMode ? '公式' : '數字答案'}的卡皮巴拉！
          </li>
        </ol>
        <div>
          <Button variant="outline" onClick={onBack}>
            稍後再來
          </Button>
          <Button className="ready-button" onClick={onStart}>
            開始
            {mode === 'challenge'
              ? '高難度挑戰'
              : formulaMode
                ? '公式'
                : '數字答案'}
            獵手
          </Button>
        </div>
      </div>
    </div>
  );
}

function Explanation({
  question,
  score,
  target,
  onNext,
}: {
  question: Question;
  score: number;
  target: number;
  onNext: () => void;
}) {
  return (
    <div className="explanation-screen">
      <div className="explanation-card">
        <img src="/assets/capy-happy.webp" alt="答對後開心跳起來的卡皮巴拉" />
        <div>
          <span className="eyebrow">答對了！</span>
          <h2>這題的正確公式</h2>
          <div className="correct-formula">{question.formula}</div>
          <p>
            <b>為什麼？</b> {question.hint}。題目給你的資料是「{question.values}
            」，先辨認題型，就能找到這個公式。
          </p>
          <div className="explain-progress">
            <Star fill="currentColor" /> 已答對 {score} / {target} 題
          </div>
          <Button className="ready-button" onClick={onNext}>
            {score >= target ? '查看過關結果' : '下一題'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function WrongHint({ hint, onClose }: { hint: string; onClose: () => void }) {
  return (
    <div className="overlay wrong-hint" role="dialog" aria-modal="true">
      <div className="wrong-hint-card">
        <img src="/assets/professor.webp" alt="卡皮巴拉博士" />
        <div>
          <span className="eyebrow">卡皮巴拉博士提示</span>
          <h2>別急，再觀察一次！</h2>
          <p>{hint}</p>
          <Button className="ready-button" onClick={onClose}>
            我再試一次
          </Button>
        </div>
      </div>
    </div>
  );
}

function Result({
  won,
  score,
  target,
  hearts,
  onRetry,
  onMap,
}: {
  won: boolean;
  score: number;
  target: number;
  hearts: number;
  onRetry: () => void;
  onMap: () => void;
}) {
  return (
    <div className="result-screen">
      <div className="result-card">
        <img
          src={won ? '/assets/capy-happy.webp' : '/assets/capy-hit.webp'}
          alt={won ? '開心的卡皮巴拉' : '雙手摀頭的卡皮巴拉'}
        />
        <span>{won ? '任務完成！' : '再試一次！'}</span>
        <h2>{won ? '聖誕星光被你點亮了' : '水豚博士幫你保留了進度'}</h2>
        <div className="result-stars">
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              fill={
                won && i < Math.max(1, Math.ceil(hearts / 2))
                  ? 'currentColor'
                  : 'transparent'
              }
            />
          ))}
        </div>
        <p>
          答對 {score} / {target} 題
        </p>
        <div className="result-actions">
          <Button variant="outline" onClick={onMap}>
            <ArrowLeft /> 回主地圖
          </Button>
          <Button className="ready-button" onClick={onRetry}>
            <RotateCcw /> 再玩一次
          </Button>
        </div>
      </div>
    </div>
  );
}

function HelpOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <div className="help-card">
        <Button variant="ghost" size="icon" className="close" onClick={onClose}>
          <X />
        </Button>
        <img src="/assets/professor.webp" alt="水豚博士" />
        <span className="eyebrow">水豚博士的小提醒</span>
        <h2>計算不搶快，出擊才刺激！</h2>
        <div className="help-steps">
          <div>
            <b>1</b>
            <span>讀題目</span>
            <p>辨認半徑、直徑與圓心角。</p>
          </div>
          <div>
            <b>2</b>
            <span>紙筆計算</span>
            <p>把公式和計算寫在紙上。</p>
          </div>
          <div>
            <b>3</b>
            <span>敲答案</span>
            <p>準備完成後，快速找到答案。</p>
          </div>
        </div>
        <Button className="primary-cta" onClick={onClose}>
          我知道了！
        </Button>
      </div>
    </div>
  );
}
