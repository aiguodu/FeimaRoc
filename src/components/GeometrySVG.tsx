import React, { useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';

interface GeometrySVGProps {
  step: number;
}

export default function GeometrySVG({ step }: GeometrySVGProps) {
  // 坐标系缩放与偏移
  const cx = 280;
  const cy = 320;
  const scale = 40;

  // 核心坐标点计算
  const C = { x: cx, y: cy };
  const A = { 
    x: cx + 3 * scale * Math.cos(-150 * Math.PI / 180), 
    y: cy + 3 * scale * Math.sin(-150 * Math.PI / 180) 
  };
  const B = { 
    x: cx + 3 * scale * Math.cos(-30 * Math.PI / 180), 
    y: cy + 3 * scale * Math.sin(-30 * Math.PI / 180) 
  };

  const E_init_angle = -80;
  const E_init = {
    x: cx + 4 * scale * Math.cos(E_init_angle * Math.PI / 180),
    y: cy + 4 * scale * Math.sin(E_init_angle * Math.PI / 180)
  };

  // 逆时针旋转 120° -> 角度减小 120° (在 SVG 中，y向下，逆时针是负方向)
  const F_init_angle = E_init_angle - 120;
  const F_init = {
    x: cx + 4 * scale * Math.cos(F_init_angle * Math.PI / 180),
    y: cy + 4 * scale * Math.sin(F_init_angle * Math.PI / 180)
  };

  // E_min_angle (E, A, F 共线)
  const alpha = -150;
  const gamma = Math.acos(2/3) * 180 / Math.PI; // 48.1897
  const E_min_angle = alpha + gamma + 60; // -41.8103
  const E_min = {
    x: cx + 4 * scale * Math.cos(E_min_angle * Math.PI / 180),
    y: cy + 4 * scale * Math.sin(E_min_angle * Math.PI / 180)
  };

  const F_min_angle = E_min_angle - 120;
  const F_min = {
    x: cx + 4 * scale * Math.cos(F_min_angle * Math.PI / 180),
    y: cy + 4 * scale * Math.sin(F_min_angle * Math.PI / 180)
  };

  // 根据步骤决定 E 和 F 的当前位置
  const E_current = step >= 4 ? E_min : E_init;
  const F_current = step >= 4 ? F_min : F_init;

  // 旋转动画状态 (使用原生 SVG transform 保证旋转中心绝对正确)
  const rotateAngle = useMotionValue(0);
  const transformStr = useTransform(rotateAngle, (a) => `rotate(${a}, ${C.x}, ${C.y})`);

  useEffect(() => {
    if (step === 2) {
      rotateAngle.set(0);
      animate(rotateAngle, -120, { duration: 1.5, ease: "easeInOut" });
    } else if (step > 2) {
      rotateAngle.set(-120);
    } else {
      rotateAngle.set(0);
    }
  }, [step, rotateAngle]);

  return (
    <svg width="100%" height="100%" viewBox="0 0 560 500" className="max-w-full max-h-full">
      <defs>
        <marker id="dot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4">
          <circle cx="5" cy="5" r="5" fill="#334155" />
        </marker>
      </defs>

      {/* 辅助圆 (E的轨迹) */}
      <circle 
        cx={C.x} cy={C.y} r={4 * scale} 
        stroke="#e2e8f0" strokeWidth="2" strokeDasharray="6 6" fill="none" 
      />

      {/* 基础三角形 ABC */}
      <polygon 
        points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`}
        fill={step >= 1 ? "rgba(59, 130, 246, 0.1)" : "none"}
        stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round"
      />

      {/* 角度标记 120° */}
      {step >= 1 && (
        <motion.path
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          d={`M ${C.x + 20 * Math.cos(-30 * Math.PI/180)} ${C.y + 20 * Math.sin(-30 * Math.PI/180)} A 20 20 0 0 0 ${C.x + 20 * Math.cos(-150 * Math.PI/180)} ${C.y + 20 * Math.sin(-150 * Math.PI/180)}`}
          stroke="#ef4444" strokeWidth="2" fill="none"
        />
      )}

      {/* 初始三角形 BCE (始终显示) */}
      <motion.polygon 
        animate={{ points: `${B.x},${B.y} ${C.x},${C.y} ${E_current.x},${E_current.y}` }}
        transition={{ duration: 1 }}
        fill="rgba(59, 130, 246, 0.1)"
        stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round"
      />

      {/* 旋转动画组 (Step 2 触发) */}
      {step >= 2 && step < 4 && (
        <motion.polygon 
          points={`${B.x},${B.y} ${C.x},${C.y} ${E_init.x},${E_init.y}`}
          fill="rgba(16, 185, 129, 0.2)"
          stroke="#10b981" strokeWidth="2" strokeDasharray="4 4"
          transform={transformStr as any}
        />
      )}

      {/* 目标三角形 ACF (旋转后的最终状态) */}
      {step >= 3 && (
        <motion.polygon 
          initial={{ opacity: 0 }}
          animate={{ 
            opacity: 1,
            points: `${A.x},${A.y} ${C.x},${C.y} ${F_current.x},${F_current.y}`
          }}
          transition={{ duration: 1 }}
          fill="rgba(16, 185, 129, 0.1)"
          stroke="#10b981" strokeWidth="2" strokeLinejoin="round"
        />
      )}

      {/* 动态线段 EA, EB, AF, EF */}
      {/* EB */}
      {step < 3 && (
        <motion.line 
          x1={E_current.x} y1={E_current.y} x2={B.x} y2={B.y} 
          stroke="#64748b" strokeWidth="2.5"
        />
      )}

      {/* EA */}
      <motion.line 
        x1={E_current.x} y1={E_current.y} x2={A.x} y2={A.y} 
        stroke={step >= 3 ? "#ef4444" : "#64748b"} strokeWidth="2.5" 
        animate={{ x1: E_current.x, y1: E_current.y }} transition={{ duration: 1 }}
      />
      
      {/* AF */}
      {step >= 3 && (
        <motion.line 
          x1={A.x} y1={A.y} x2={F_current.x} y2={F_current.y} 
          stroke="#ef4444" strokeWidth="2.5"
          animate={{ x2: F_current.x, y2: F_current.y }} transition={{ duration: 1 }}
        />
      )}

      {/* EF 虚线连线 (Step 3 以后显示) */}
      {step >= 3 && (
        <motion.line 
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1, x1: E_current.x, y1: E_current.y, x2: F_current.x, y2: F_current.y }}
          transition={{ duration: 1 }}
          x1={E_current.x} y1={E_current.y} x2={F_current.x} y2={F_current.y} 
          stroke="#ef4444" strokeWidth="3" strokeDasharray="6 6"
        />
      )}

      {/* 辅助线 CE, CF (Step 5) */}
      {step >= 5 && (
        <>
          <line x1={C.x} y1={C.y} x2={E_current.x} y2={E_current.y} stroke="#f59e0b" strokeWidth="2" />
          <line x1={C.x} y1={C.y} x2={F_current.x} y2={F_current.y} stroke="#f59e0b" strokeWidth="2" />
          <polygon 
            points={`${C.x},${C.y} ${E_current.x},${E_current.y} ${F_current.x},${F_current.y}`}
            fill="rgba(245, 158, 11, 0.1)"
          />
          {/* 垂线 */}
          <line 
            x1={C.x} y1={C.y} 
            x2={(E_current.x + F_current.x)/2} y2={(E_current.y + F_current.y)/2} 
            stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" 
          />
        </>
      )}

      {/* 顶点与标签 */}
      <g className="font-serif italic text-xl fill-slate-800 font-bold">
        <circle cx={C.x} cy={C.y} r="4" fill="#334155" />
        <text x={C.x - 10} y={C.y + 25}>C</text>

        <circle cx={A.x} cy={A.y} r="4" fill="#334155" />
        <text x={A.x - 25} y={A.y + 5}>A</text>

        <circle cx={B.x} cy={B.y} r="4" fill="#334155" />
        <text x={B.x + 15} y={B.y + 5}>B</text>

        <circle 
          cx={E_current.x} cy={E_current.y} r="6" fill="#ef4444" 
          style={{ transition: 'all 1s ease-in-out' }}
        />
        <text 
          x={E_current.x + 10} y={E_current.y - 10} fill="#ef4444"
          fontSize="24" fontWeight="bold"
          style={{ transition: 'all 1s ease-in-out' }}
        >E</text>

        {step >= 2 && (
          <>
            <circle 
              cx={F_current.x} cy={F_current.y} r="6" fill="#10b981"
              style={{ transition: 'all 1s ease-in-out' }}
            />
            <text 
              x={F_current.x + 10} y={F_current.y + 20} fill="#10b981"
              fontSize="24" fontWeight="bold"
              style={{ transition: 'all 1s ease-in-out' }}
            >F</text>
          </>
        )}
      </g>
    </svg>
  );
}
