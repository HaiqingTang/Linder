"use client"

import { useRef, useEffect } from "react"
import { motion, useMotionValue, useTransform, PanInfo, animate } from "framer-motion"
import type { Job } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { 
  Building2, 
  MapPin, 
  Banknote, 
  Calendar, 
  Briefcase,
  ExternalLink,
  Star,
  X,
  Heart
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface SwipeCardProps {
  job: Job
  onSwipe: (direction: "left" | "right") => void
  isTop: boolean
}

export function SwipeCard({ job, onSwipe, isTop }: SwipeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 300], [-25, 25])
  const opacity = useTransform(x, [-300, -150, 0, 150, 300], [0, 1, 1, 1, 0])
  
  // 心动 / 下一位 标签透明度
  const likeOpacity = useTransform(x, [0, 100], [0, 1])
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0])
  
  // 背景颜色渐变
  const bgGreen = useTransform(x, [0, 150], [0, 0.15])
  const bgRed = useTransform(x, [-150, 0], [0.15, 0])

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 120
    if (info.offset.x > threshold) {
      // 右滑 - 心动
      animate(x, 500, { duration: 0.3 })
      setTimeout(() => onSwipe("right"), 150)
    } else if (info.offset.x < -threshold) {
      // 左滑 - 下一位
      animate(x, -500, { duration: 0.3 })
      setTimeout(() => onSwipe("left"), 150)
    } else {
      // 弹回
      animate(x, 0, { type: "spring", stiffness: 500, damping: 30 })
    }
  }

  // 支持键盘操作
  useEffect(() => {
    if (!isTop) return
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        animate(x, 500, { duration: 0.3 })
        setTimeout(() => onSwipe("right"), 150)
      } else if (e.key === "ArrowLeft") {
        animate(x, -500, { duration: 0.3 })
        setTimeout(() => onSwipe("left"), 150)
      }
    }
    
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isTop, onSwipe, x])

  return (
    <motion.div
      ref={cardRef}
      className="absolute inset-0 touch-none select-none"
      style={{ 
        x, 
        rotate, 
        opacity,
        zIndex: isTop ? 10 : 0,
      }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      initial={{ scale: isTop ? 1 : 0.95, y: isTop ? 0 : 20 }}
      animate={{ 
        scale: isTop ? 1 : 0.95, 
        y: isTop ? 0 : 20,
        transition: { duration: 0.3 }
      }}
      exit={{ 
        x: x.get() > 0 ? 500 : -500, 
        opacity: 0,
        transition: { duration: 0.3 }
      }}
      whileDrag={{ cursor: "grabbing" }}
    >
      {/* Card Container */}
      <div className="relative h-full w-full cursor-grab active:cursor-grabbing overflow-hidden rounded-3xl shadow-2xl border border-border/30"
        style={{ background: "linear-gradient(180deg, oklch(0.2 0.03 20) 0%, oklch(0.15 0.025 20) 100%)" }}>
        
        {/* 绿色/红色背景overlay */}
        <motion.div 
          className="absolute inset-0 bg-green-500 pointer-events-none"
          style={{ opacity: bgGreen }}
        />
        <motion.div 
          className="absolute inset-0 bg-red-500 pointer-events-none"
          style={{ opacity: bgRed }}
        />

        {/* LIKE 标签 - Tinder风格 */}
        <motion.div 
          className="absolute top-8 left-8 z-20 pointer-events-none"
          style={{ opacity: likeOpacity, rotate: -12 }}
        >
          <div className="px-4 py-2 border-4 border-green-400 rounded-lg">
            <span className="text-green-400 font-black text-3xl tracking-wider">LIKE</span>
          </div>
        </motion.div>
        
        {/* NOPE 标签 - Tinder风格 */}
        <motion.div 
          className="absolute top-8 right-8 z-20 pointer-events-none"
          style={{ opacity: nopeOpacity, rotate: 12 }}
        >
          <div className="px-4 py-2 border-4 border-red-400 rounded-lg">
            <span className="text-red-400 font-black text-3xl tracking-wider">NOPE</span>
          </div>
        </motion.div>

        {/* Card Content */}
        <div className="relative z-10 h-full flex flex-col p-6 md:p-8">
          
          {/* Top Section - Title & Company */}
          <div className="mb-auto">
            <div className="flex items-start gap-3 mb-3">
              <h2 className="text-2xl md:text-3xl font-black text-white leading-tight flex-1">
                {job.title}
              </h2>
              {job.isSenior && (
                <Badge className="bg-accent text-white shrink-0 font-bold text-xs px-2 py-1">
                  <Star className="w-3 h-3 mr-1" />
                  精英
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-2 text-white/80 text-lg mb-4">
              <Building2 className="w-5 h-5" />
              <span className="font-semibold">{job.company}</span>
            </div>

            {/* Salary - Big & Bold */}
            {job.salary && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full"
                style={{ background: "linear-gradient(135deg, oklch(0.72 0.21 40), oklch(0.63 0.26 22))" }}>
                <Banknote className="w-5 h-5 text-white" />
                <span className="font-black text-white text-lg">{job.salary}</span>
              </div>
            )}
          </div>

          {/* Middle - Info Pills */}
          <div className="flex flex-wrap gap-2 mb-6">
            {job.city && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-white/90 text-sm">
                <MapPin className="w-3.5 h-3.5" />
                <span>{job.city}</span>
              </div>
            )}
            {job.type && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-white/90 text-sm">
                <Briefcase className="w-3.5 h-3.5" />
                <span>{job.type}</span>
              </div>
            )}
            {job.postedDate && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-white/90 text-sm">
                <Calendar className="w-3.5 h-3.5" />
                <span>{job.postedDate}</span>
              </div>
            )}
          </div>

          {/* Description */}
          {job.description && (
            <div className="mb-6">
              <p className="text-white/70 leading-relaxed text-sm line-clamp-4">
                {job.description}
              </p>
            </div>
          )}

          {/* Bottom - Link & Hint */}
          <div className="mt-auto space-y-4">
            {job.link && (
              <a
                href={job.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="w-4 h-4" />
                查看原帖
              </a>
            )}
            
            <div className="text-center pt-4 border-t border-white/10">
              <p className="text-white/40 text-xs">
                左滑 NOPE · 右滑 LIKE
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

interface SwipeButtonsProps {
  onSwipe: (direction: "left" | "right") => void
  disabled?: boolean
}

export function SwipeButtons({ onSwipe, disabled }: SwipeButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-6 py-4">
      {/* NOPE Button */}
      <Button
        variant="outline"
        className="w-16 h-16 rounded-full border-2 border-red-400/60 text-red-400 bg-transparent hover:bg-red-400 hover:text-white hover:border-red-400 transition-all duration-200 hover:scale-110 active:scale-95 shadow-lg hover:shadow-red-400/30"
        onClick={() => onSwipe("left")}
        disabled={disabled}
        aria-label="下一位"
      >
        <X className="w-8 h-8" strokeWidth={3} />
      </Button>
      
      {/* LIKE Button */}
      <Button
        className="w-20 h-20 rounded-full border-0 text-white transition-all duration-200 hover:scale-110 active:scale-95 shadow-xl"
        style={{ 
          background: "linear-gradient(135deg, oklch(0.65 0.2 145), oklch(0.55 0.18 150))",
          boxShadow: "0 8px 32px oklch(0.65 0.2 145 / 0.4)"
        }}
        onClick={() => onSwipe("right")}
        disabled={disabled}
        aria-label="心动了"
      >
        <Heart className="w-9 h-9" fill="white" strokeWidth={0} />
      </Button>
    </div>
  )
}
