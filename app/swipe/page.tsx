"use client"

import { useState, useCallback, useMemo } from "react"
import { useJobStore } from "@/lib/store"
import { SwipeCard, SwipeButtons } from "@/components/swipe-card"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { 
  Flame, 
  PartyPopper, 
  Upload, 
  Heart,
  Undo2
} from "lucide-react"

export default function SwipePage() {
  const jobs = useJobStore((state) => state.jobs)
  const updateJobStatus = useJobStore((state) => state.updateJobStatus)
  const [swipeHistory, setSwipeHistory] = useState<{ id: string; direction: "left" | "right" }[]>([])

  const newJobs = useMemo(() => jobs.filter(j => j.status === 'new'), [jobs])
  
  const stats = useMemo(() => {
    const today = new Date().toDateString()
    return {
      swipedToday: jobs.filter(j => j.status !== 'new' && j.swipedAt && new Date(j.swipedAt).toDateString() === today).length,
      toApply: jobs.filter(j => j.status === 'liked').length,
    }
  }, [jobs])

  const currentJob = newJobs[0]
  const nextJob = newJobs[1]
  const totalToSwipe = newJobs.length + stats.swipedToday
  const progress = totalToSwipe > 0 ? (stats.swipedToday / totalToSwipe) * 100 : 0

  const handleSwipe = useCallback((direction: "left" | "right") => {
    if (!currentJob) return

    const newStatus = direction === "right" ? "liked" : "passed"
    updateJobStatus(currentJob.id, newStatus)
    
    setSwipeHistory(prev => [...prev, { id: currentJob.id, direction }])
    
    if (direction === "right") {
      toast.success("心动了！加入心动清单", {
        description: `${currentJob.title} @ ${currentJob.company}`,
      })
    } else {
      toast("下一位~", { description: "没关系，缘分未到" })
    }
  }, [currentJob, updateJobStatus])

  const handleUndo = useCallback(() => {
    const lastSwipe = swipeHistory[swipeHistory.length - 1]
    if (!lastSwipe) return

    updateJobStatus(lastSwipe.id, "new")
    setSwipeHistory(prev => prev.slice(0, -1))
    toast.info("悔棋了？没事，重新看看")
  }, [swipeHistory, updateJobStatus])

  if (newJobs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center border-border/50">
          <CardContent className="pt-10 pb-8">
            {stats.swipedToday > 0 ? (
              <>
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6"
                  style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}>
                  <PartyPopper className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-3xl font-black mb-2">今天的约会结束了！</h2>
                <p className="text-muted-foreground mb-2 text-base">
                  你今天约了 <span className="text-foreground font-bold">{stats.swipedToday}</span> 个对象
                </p>
                <p className="text-muted-foreground mb-6">
                  其中 <span className="text-primary font-bold">{stats.toApply}</span> 个让你心动，去撩吧！
                </p>
                <div className="flex flex-col gap-3">
                  <Button asChild size="lg" className="font-bold">
                    <Link href="/to-apply">
                      <Heart className="w-4 h-4 mr-2" />
                      查看心动清单
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/import">
                      <Upload className="w-4 h-4 mr-2" />
                      再找些对象
                    </Link>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-secondary mb-6">
                  <Flame className="w-12 h-12 text-muted-foreground" />
                </div>
                <h2 className="text-3xl font-black mb-2">还没有对象</h2>
                <p className="text-muted-foreground mb-6 text-base">
                  先去找一些对象，才能开始约嘛~
                </p>
                <Button asChild size="lg" className="font-bold">
                  <Link href="/import">
                    <Upload className="w-4 h-4 mr-2" />
                    去找对象
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col p-6 md:p-8">
      {/* Header */}
      <div className="max-w-lg mx-auto w-full mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-primary" />
            <span className="font-bold text-lg">约一约</span>
          </div>
          <span className="text-sm text-muted-foreground">
            还剩 <span className="font-bold text-foreground">{newJobs.length}</span> 个等你
          </span>
        </div>
        <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
          <div 
            className="h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, background: "linear-gradient(90deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))" }}
          />
        </div>
      </div>

      {/* Card Stack */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-full max-w-lg h-[500px] md:h-[550px]">
          <AnimatePresence>
            {nextJob && (
              <SwipeCard key={nextJob.id} job={nextJob} onSwipe={() => {}} isTop={false} />
            )}
            {currentJob && (
              <SwipeCard key={currentJob.id} job={currentJob} onSwipe={handleSwipe} isTop={true} />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Buttons */}
      <div className="max-w-lg mx-auto w-full">
        <SwipeButtons onSwipe={handleSwipe} disabled={!currentJob} />
        
        {swipeHistory.length > 0 && (
          <div className="flex justify-center mt-4">
            <Button variant="ghost" size="sm" onClick={handleUndo} className="text-muted-foreground hover:text-foreground">
              <Undo2 className="w-4 h-4 mr-2" />
              悔棋
            </Button>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-muted-foreground mt-6">
        键盘 ← 下一位 &nbsp;|&nbsp; → 心动了
      </div>
    </div>
  )
}
