import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, ChevronLeft, BookOpen, Target, RotateCw, GitMerge, Move, Calculator } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import GeometrySVG from './components/GeometrySVG';
import StepPanel from './components/StepPanel';
import { playTTS, stopTTS } from './services/ttsService';

// 定义步骤数据
export const STEPS = [
  {
    id: 0,
    title: "解题思路",
    icon: <BookOpen className="w-5 h-5 text-blue-500" />,
    desc: "将两条分散的线段转化为同一直线上的线段。",
    detail: "本题要求动点 E 到定点 A、B 的距离之和 EA + EB 的最小值。遇到这类“两线段之和求最值”的问题，核心策略是通过几何变换（如对称、旋转），将分散的线段拼接起来，利用“两点之间线段最短”来求解。",
    tts: "同学们好，这道题要求动点到两定点距离之和的最小值。遇到这类问题，我们通常会考虑通过旋转，将两条分散的线段转化到同一直线上。"
  },
  {
    id: 1,
    title: "挖掘隐藏条件",
    icon: <Target className="w-5 h-5 text-indigo-500" />,
    desc: "等腰且顶角为 120°，暗示 120° 旋转。",
    detail: "∵ AC = BC = 3\n∵ ∠ACB = 120°\n这构成了一个特殊的等腰三角形。相等的线段和特殊的角度（120°）强烈暗示我们可以以点 C 为旋转中心，进行 120° 的逆时针旋转构造。",
    tts: "首先观察题目给定的条件。三角形ABC中，AC等于BC等于3，且夹角为120度。这个120度的等腰三角形，强烈暗示我们可以使用120度的旋转来构造全等三角形。"
  },
  {
    id: 2,
    title: "构造旋转",
    icon: <RotateCw className="w-5 h-5 text-emerald-500" />,
    desc: "将 △BCE 绕点 C 逆时针旋转 120°。",
    detail: "以点 C 为旋转中心，将 △BCE 逆时针旋转 120°，得到 △ACF。\n此时：\n点 B 旋转到了点 A 的位置。\n点 E 旋转到了点 F 的位置。",
    tts: "我们以点C为旋转中心，将三角形BCE逆时针旋转120度，得到三角形ACF。大家看，点B刚好旋转到了点A的位置，而点E旋转到了点F。"
  },
  {
    id: 3,
    title: "转化线段",
    icon: <GitMerge className="w-5 h-5 text-amber-500" />,
    desc: "EA + EB 转化为 EA + AF。",
    detail: "根据旋转的性质，全等三角形对应边相等：\n∴ BE = AF\n∴ EA + EB = EA + AF\n现在问题转化为：求折线 E-A-F 的最小长度。",
    tts: "因为是旋转，所以线段BE等于线段AF。这样一来，我们要求解的 EA加EB，就成功转化为了 EA加AF。现在问题变成了：求折线 E-A-F 的最小长度。"
  },
  {
    id: 4,
    title: "两点之间线段最短",
    icon: <Move className="w-5 h-5 text-purple-500" />,
    desc: "当 E、A、F 三点共线时取得最小值。",
    detail: "在 △EAF 中，根据三角形三边关系：\nEA + AF ≥ EF\n当且仅当点 E、A、F 三点共线时，等号成立。\n此时 EA + EB 的最小值即为线段 EF 的长度。",
    tts: "根据两点之间线段最短，当点E、A、F三点共线时，EA加AF取得最小值，也就是线段EF的长度。我们让点E滑动到这个位置看看。"
  },
  {
    id: 5,
    title: "计算结果",
    icon: <Calculator className="w-5 h-5 text-red-500" />,
    desc: "解 △ECF 求得 EF 的长度。",
    detail: "在 △ECF 中：\n∵ CE = 4，CF = CE = 4\n∵ ∠ECF = 120° (旋转角)\n过点 C 作 EF 的垂线，利用 30°-60°-90° 直角三角形性质可得：\nEF = 2 × (4 × sin60°) = 4√3。",
    tts: "最后我们来计算EF的长度。在三角形ECF中，CE和CF都等于4，夹角是旋转角120度。通过解这个等腰三角形，很容易算出底边EF的长度为4倍根号3。这就是本题的最终答案。"
  }
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [subtitle, setSubtitle] = useState("");

  // 处理步骤切换
  const goToStep = (step: number) => {
    if (step >= 0 && step < STEPS.length) {
      stopTTS();
      setCurrentStep(step);
      setIsPlaying(false);
      setSubtitle("");
    }
  };

  // 处理 TTS 播放
  const handlePlayTTS = () => {
    if (isPlaying) {
      stopTTS();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      playTTS(
        STEPS[currentStep].tts,
        (text) => setSubtitle(text),
        () => setIsPlaying(false)
      );
    }
  };

  // 卸载时停止声音
  useEffect(() => {
    return () => stopTTS();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 font-sans">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="h-16 border-b border-slate-100 flex items-center justify-between px-6 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
              几何动点最值
            </span>
            <h1 className="text-lg font-bold text-slate-800">
              利用旋转构造解决“费马点”变式
            </h1>
          </div>
          <div className="text-sm text-slate-500 font-medium">
            步骤 {currentStep + 1} / {STEPS.length}
          </div>
        </div>

        {/* Main Content Area (Fixed Height 570px) */}
        <div className="h-[570px] flex flex-col md:flex-row relative">
          
          {/* Left: Geometry SVG Area (55%) */}
          <div className="w-full md:w-[55%] h-full bg-white relative flex items-start pt-8 justify-center overflow-hidden">
            <GeometrySVG step={currentStep} />
            
            {/* Floating Subtitles (Anti-Collision) */}
            <AnimatePresence>
              {(isPlaying || subtitle) && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="absolute bottom-6 w-[90%] bg-slate-900/70 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-white/10 z-50"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      {isPlaying ? (
                        <div className="flex gap-1">
                          <span className="w-1.5 h-4 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-1.5 h-4 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-1.5 h-4 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                      ) : (
                        <BookOpen className="w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    <p className="text-white text-lg leading-relaxed font-medium tracking-wide max-h-[100px] overflow-y-auto pr-2">
                      {subtitle || "点击播放讲解..."}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Logic & Explanation Area (45%) */}
          <div className="w-full md:w-[45%] h-full bg-slate-50 border-l border-slate-100 overflow-y-auto">
            <StepPanel stepData={STEPS[currentStep]} />
          </div>
        </div>

        {/* Footer Controls */}
        <div className="h-20 border-t border-slate-200 bg-white flex items-center justify-between px-6 shrink-0">
          <button
            onClick={() => goToStep(0)}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors font-medium"
          >
            <RotateCcw className="w-4 h-4" />
            重新开始
          </button>

          <button
            onClick={handlePlayTTS}
            className={`flex items-center gap-2 px-8 py-3 rounded-full font-bold text-white shadow-lg transition-all transform hover:scale-105 active:scale-95 ${
              isPlaying ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/30' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'
            }`}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
            {isPlaying ? '暂停讲解' : '播放讲解'}
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => goToStep(currentStep - 1)}
              disabled={currentStep === 0}
              className="p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent rounded-full transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => goToStep(currentStep + 1)}
              disabled={currentStep === STEPS.length - 1}
              className="flex items-center gap-1 px-5 py-2 bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-800 rounded-full transition-colors font-medium"
            >
              下一步
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
