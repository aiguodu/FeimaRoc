import React from 'react';
import { motion } from 'motion/react';

interface StepPanelProps {
  stepData: {
    title: string;
    icon: React.ReactNode;
    desc: string;
    detail: string;
  };
}

export default function StepPanel({ stepData }: StepPanelProps) {
  return (
    <motion.div 
      key={stepData.title}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="p-8 h-full flex flex-col"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100">
          {stepData.icon}
        </div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
          {stepData.title}
        </h2>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-6">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">核心结论</h3>
        <p className="text-lg text-slate-700 font-medium leading-relaxed">
          {stepData.desc}
        </p>
      </div>

      <div className="flex-1">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">详细推导</h3>
        <div className="prose prose-slate max-w-none">
          {stepData.detail.split('\n').map((line, i) => (
            <p key={i} className="text-slate-600 mb-3 leading-relaxed font-serif text-[1.05rem]">
              {line.includes('∵') || line.includes('∴') ? (
                <span className="font-semibold text-slate-800">{line}</span>
              ) : (
                line
              )}
            </p>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
