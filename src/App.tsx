import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, RotateCcw, Play, Pause, Loader, BookOpen, Target, RotateCw, GitMerge, Move, Calculator , Home } from 'lucide-react';
import GeometrySVG from './components/GeometrySVG';
import { generateAndPlayTts, stopTTS } from './ttsService';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type TtsState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------
export const STEPS = [
  {
    id: 0,
    title: "第一步：解题思路总览",
    icon: <BookOpen className="w-5 h-5" />,
    desc: "将不规则路径转化为同一直线上的线段最短问题",
    detail: "本题中心目标是求 EA + EB 的最小值。核心策略：通过几何变换（如旋转），将折线路径转化为直线路径，利用“两点之间线段最短”原理求解。这是初中几何解最值题的‘降维打击’大法！",
    tts: "同学们好！今天我们来挑战一道非常经典的‘费马点’变式题。题目要求 EA 加 EB 的最小值。看到这种‘两条线段之和’的问题，咱们的头脑里要立刻蹦出一个核心词：‘转化’。咱们的目标，就是要把这两条别扭的折线，通过几何变换变到同一直线上。记住，‘两点之间线段最短’是我们最强大的武器！"
  },
  {
    id: 1,
    title: "第二步：挖掘隐藏条件",
    icon: <Target className="w-5 h-5" />,
    desc: "捕捉特殊的角度与等长线段",
    detail: "已知：AC = BC = 3，∠ACB = 120°。\n观察：等腰三角形且顶角为 120°，这是非常强烈的‘旋转构造’信号。120° 的补角是 60°，这往往预示着旋转后能凑出特殊的几何关系。",
    tts: "咱们先来扫视一下战场。三角形ABC中，AC和BC都是3，夹角是120度。同学们，看到这种‘等长的腰’加上‘特殊角度’，你的辅助线灵感是不是已经动了？没错，这个120度就像是一个指挥棒，正指引着我们进行旋转构造。咱们接着往下看，见证奇迹的时刻！"
  },
  {
    id: 2,
    title: "第三步：精妙构造旋转",
    icon: <RotateCw className="w-5 h-5" />,
    desc: "以 C 为中心，将 △BCE 逆时针旋转 120°",
    detail: "动作：将 △BCE 绕点 C 逆时针旋转 120° 得到 △ACF。\n效果：此时点 B 与点 A 重合，点 E 旋转到了点 F 的位置。原本分散的三角形通过‘旋转’组合在了一起。",
    tts: "好，重点来了！我们以点C为旋转中心，把三角形BCE咔嚓一下，逆时针旋转120度，得到一个新的三角形ACF。大家看屏幕，点B刚好旋到了点A的位置，而点E由于旋转也跑到了点F。通过这一转，复杂的图形瞬间变得有规律了！"
  },
  {
    id: 3,
    title: "第四步：实现线段转化",
    icon: <GitMerge className="w-5 h-5" />,
    desc: "变折为直，EA + EB 转化为 EA + AF",
    detail: "由于旋转前后的三角形全等：\n∴ BE = AF (对应边相等)\n那么：EA + EB = EA + AF。\n瞧！我们求的目标已经成功由‘求两条分散线段’变成了‘求折线 E-A-F’的长度。",
    tts: "大家注意看，因为旋转前后的三角形是全等的，所以线段BE和AF是完全相等的。这样一来，咱们求的EA加EB，就华丽变身为EA加AF。同学们，咱们的‘移花接木’战术成功了！现在问题简化成了：求折线EAF什么时候最短。"
  },
  {
    id: 4,
    title: "第五步：定格最小值时刻",
    icon: <Move className="w-5 h-5" />,
    desc: "三点共线，两点之间线段最短",
    detail: "在 △EAF 中，根据三角形两边之和大于第三边：\nEA + AF ≥ EF\n只有当 E、A、F 三点共线时，折线 EAF 取最小值 EF。这就是我们要找的最优位置！",
    tts: "道理很简单：两点之间，线段最短！当点E、点A和点F这三点跑到了同一直线上时，折线就变成了直线EF。这个时候，咱们要找的最小值就出现了，它刚好就是线段EF的长度。咱们让动点滑到这个共线的位置感受一下。"
  },
  {
    id: 5,
    title: "第六步：数学建模与计算",
    icon: <Calculator className="w-5 h-5" />,
    desc: "解等腰三角形 ECF，得出最终答案",
    detail: "在 △ECF 中：\nCE = 4, CF = 4 (旋转保持长度不变)\n∠ECF = 120° (旋转角)\n过 C 作垂线利用 30° 直角三角形性质：\nEF = 2 × (4 × cos30°) = 4√3 ≈ 6.93。",
    tts: "最后一步，收官计算！三角形ECF是个腰长为4、顶角为120度的等腰三角形。咱们过点C向底边作条高，利用30度角的三角函数值，分分钟就能算出EF的长是4倍根号3。这就是本题的正确答案！回顾全过程：特殊角度激发的旋转，让分散的线段‘化折为直’。这种转化思想，就是几何解题的终极武器！"
  }
];

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);

  // TTS state
  const [ttsState, setTtsState] = useState<TtsState>('idle');
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [subtitle, setSubtitle] = useState<string | null>(null);
  const [subtitleVisible, setSubtitleVisible] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Stop TTS when step changes
  useEffect(() => {
    stopTTS();
    audioRef.current = null;
    setTtsState('idle');
    setTtsError(null);
    setSubtitle(null);
    setSubtitleVisible(false);
  }, [currentStep]);

  // ---------------------------------------------------------------------------
  // TTS playback
  // ---------------------------------------------------------------------------
  const handlePlayPause = useCallback(async () => {
    if (ttsState === 'loading') return;

    if (ttsState === 'playing') {
      audioRef.current?.pause();
      setTtsState('paused');
      return;
    }

    if (ttsState === 'paused' && audioRef.current) {
      audioRef.current.play();
      setTtsState('playing');
      return;
    }

    // Start fresh
    setTtsState('loading');
    setTtsError(null);
    const ttsText = STEPS[currentStep].tts;
    setSubtitle(ttsText);
    setSubtitleVisible(true);

    try {
      const audio = await generateAndPlayTts(
        ttsText,
        undefined,
        () => {
          setTtsState('idle');
        }
      );
      audioRef.current = audio;
      setTtsState('playing');
    } catch (err) {
      console.error('[TTS]', err);
      setTtsError('TTS 生成失败');
      setTtsState('error');
      setSubtitleVisible(false);
    }
  }, [ttsState, currentStep]);

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------
  const ttsIcon = () => {
    switch (ttsState) {
      case 'loading': return <Loader className="w-5 h-5 animate-spin" />;
      case 'playing': return <Pause className="w-5 h-5" />;
      default:        return <Play  className="w-5 h-5" />;
    }
  };

  const ttsLabel = () => {
    switch (ttsState) {
      case 'loading': return '生成中…';
      case 'playing': return '暂停讲解';
      case 'paused':  return '继续讲解';
      default:        return '🧑‍🏫 Tina老师讲解';
    }
  };

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------
  const nextStep = () => setCurrentStep(s => Math.min(s + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep(s => Math.max(s - 1, 0));
  const reset = () => setCurrentStep(0);

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-6 flex items-center justify-center font-sans">
      <div className="flex flex-col w-full max-w-6xl mx-auto bg-slate-50 rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        
        {/* Header */}
        <header className="bg-white h-16 px-6 border-b border-slate-200 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <a href="/" className="text-slate-400 hover:text-blue-600 transition-colors p-1" title="返回主页"><Home className="w-5 h-5" /></a>
            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold uppercase">
              几何动点
            </span>
            <div className="relative cursor-help" onMouseEnter={() => setShowQuestion(true)} onMouseLeave={() => setShowQuestion(false)}>
              <h1 className="text-lg font-bold text-slate-800">
              利用旋转构造解决“费马点”变式
            </h1>
              <AnimatePresence>
                {showQuestion && (
                  <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.95 }} className="absolute z-50 top-full left-0 mt-2 p-2 bg-white rounded-xl shadow-2xl border border-slate-200 w-[400px]">
                    <div className="text-xs text-slate-400 mb-1 px-1">题目原题预览</div>
                    <img src="/images/8-1.png" alt="题目原题" className="w-full h-auto rounded-lg border border-slate-100" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            进度 {currentStep + 1} / {STEPS.length}
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex flex-col md:flex-row h-[570px]">
          
          {/* Left: Visual Area (55%) */}
          <div className="w-full md:w-[55%] relative bg-white border-r border-slate-200 flex items-center justify-center overflow-hidden">
            <div className="w-full h-full p-6 flex items-center justify-center">
              <GeometrySVG step={currentStep} />
            </div>

            {/* Subtitle Overlay */}
            <AnimatePresence>
              {subtitle && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.35 }}
                  className="absolute bottom-4 left-0 right-0 px-4 pointer-events-none z-20 flex justify-center"
                >
                  <div className="bg-slate-900/60 backdrop-blur-md text-white p-4 rounded-xl shadow-2xl border border-white/10 w-[90%] max-w-2xl">
                    <p className="text-sm leading-relaxed text-center font-medium tracking-wide">
                      {subtitle}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Explanation Area (45%) */}
          <div className="w-full md:w-[45%] bg-slate-50 flex flex-col overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-1 p-6 flex flex-col gap-4"
              >
                {/* Step title */}
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 text-blue-500">
                    {STEPS[currentStep].icon}
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">{STEPS[currentStep].title}</h2>
                </div>

                {/* Description */}
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                  <p className="text-slate-700 text-lg leading-relaxed font-medium">
                    {STEPS[currentStep].desc}
                  </p>
                </div>

                {/* Detail derivation */}
                <div className="bg-slate-100 p-5 rounded-xl border border-slate-200">
                  <h3 className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">详细推导过程</h3>
                  <div className="text-slate-600 leading-loose whitespace-pre-line text-sm">
                    {STEPS[currentStep].detail}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-white h-20 px-6 border-t border-slate-200 grid grid-cols-3 items-center shrink-0">
          <div className="flex justify-start">
            <button 
              onClick={reset}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium text-sm px-4 py-2 hover:bg-slate-50 rounded-lg"
            >
              <RotateCcw className="w-4 h-4" />
              重新开始
            </button>
          </div>

          <div className="flex justify-center">
            <button
              onClick={handlePlayPause}
              disabled={ttsState === 'loading'}
              className={`flex items-center justify-center gap-2 px-8 py-2.5 rounded-full font-bold text-white transition-all shadow-md active:scale-95 ${
                ttsState === 'playing' ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-200' :
                ttsError ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-200' :
                'bg-blue-600 hover:bg-blue-700 shadow-blue-200'
              } disabled:opacity-70 disabled:cursor-not-allowed text-sm`}
            >
              {ttsIcon()}
              {ttsError ? '重试讲解' : ttsLabel()}
            </button>
          </div>
          
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center gap-1 px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-medium shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
              上一步
            </button>
            <button
              onClick={nextStep}
              disabled={currentStep === STEPS.length - 1}
              className="flex items-center gap-1 px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-medium shadow-sm"
            >
              {currentStep === STEPS.length - 1 ? '讲解完成' : '下一步'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </footer>

      </div>
    </div>
  );
}
