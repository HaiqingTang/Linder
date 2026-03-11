"use client"

import { useMemo } from "react"
import { useJobStore } from "@/lib/store"
import { LinderLogo } from "@/components/linder-logo"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { 
  Upload, 
  Flame, 
  Heart,
  HeartCrack,
  TrendingUp,
  Sparkles,
  Send
} from "lucide-react"

function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon, 
  colorClass,
  href
}: { 
  title: string
  value: number
  description: string
  icon: React.ElementType
  colorClass: string
  href?: string
}) {
  const content = (
    <Card className={`relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 border-border/50 ${href ? 'cursor-pointer' : ''}`}>
      <div className={`absolute inset-0 opacity-5 ${colorClass}`} />
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-xl ${colorClass} bg-opacity-20`}>
          <Icon className="w-4 h-4 text-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-black">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  )

  if (href) return <Link href={href}>{content}</Link>
  return content
}

export default function Dashboard() {
  const jobs = useJobStore((state) => state.jobs)
  
  const stats = useMemo(() => {
    const today = new Date().toDateString()
    return {
      importedToday: jobs.filter(j => new Date(j.importedAt).toDateString() === today).length,
      swipedToday: jobs.filter(j => j.status !== 'new' && j.swipedAt && new Date(j.swipedAt).toDateString() === today).length,
      toApply: jobs.filter(j => j.status === 'liked').length,
      applied: jobs.filter(j => j.status === 'applied').length,
      passed: jobs.filter(j => j.status === 'passed').length,
    }
  }, [jobs])
  
  const newJobsCount = useMemo(() => jobs.filter(j => j.status === 'new').length, [jobs])
  const progressPct = stats.importedToday > 0 ? Math.round((stats.swipedToday / stats.importedToday) * 100) : 0

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto">

      {/* Hero */}
      <div className="mb-10 flex items-center gap-5">
        <LinderLogo size="xl" showText={false} />
        <div>
          <h1 className="text-4xl md:text-5xl font-black text-foreground leading-tight tracking-tight">
            今天撩了几个？
          </h1>
          <p className="text-muted-foreground mt-1 text-lg">
            机会不等人，心动了就冲
          </p>
        </div>
      </div>

      {/* CTA Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
        <Card className="relative overflow-hidden border-0" style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white text-xl">
              <Sparkles className="w-5 h-5" />
              {newJobsCount > 0 ? `${newJobsCount} 个在等你` : "缘分来了"}
            </CardTitle>
            <CardDescription className="text-white/75 text-base">
              {newJobsCount > 0 
                ? "别让TA们等太久，右滑吧宝"
                : "先去找几个对象，才能约嘛"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="lg" className="bg-white text-primary font-bold hover:bg-white/90 hover:scale-105 transition-transform">
              {newJobsCount > 0 ? (
                <Link href="/swipe">
                  <Flame className="w-4 h-4 mr-2" />
                  开始约
                </Link>
              ) : (
                <Link href="/import">
                  <Upload className="w-4 h-4 mr-2" />
                  找对象去
                </Link>
              )}
            </Button>
          </CardContent>
          {/* decorative */}
          <div className="absolute -bottom-8 -right-8 w-40 h-40 rounded-full bg-white/10" />
          <div className="absolute -top-6 -right-2 w-24 h-24 rounded-full bg-white/5" />
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="w-5 h-5 text-primary" />
              今日进度
            </CardTitle>
            <CardDescription>
              {progressPct === 100 ? "今天的对象都撩完了，牛！" : "继续滑，不要停"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-end justify-between">
              <span className="text-muted-foreground text-sm">已约 / 总数</span>
              <span className="font-black text-2xl">{stats.swipedToday} / {stats.importedToday}</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
              <div 
                className="h-3 rounded-full transition-all duration-700"
                style={{ 
                  width: `${progressPct}%`,
                  background: "linear-gradient(90deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"
                }}
              />
            </div>
            <p className="text-right text-sm font-semibold text-primary">{progressPct}% 完成</p>
          </CardContent>
        </Card>
      </div>

      {/* Stats */}
      <h2 className="text-sm font-semibold text-muted-foreground tracking-widest uppercase mb-4">恋爱战报</h2>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
        <StatCard
          title="今日相亲"
          value={stats.importedToday}
          description="新档案入库"
          icon={Upload}
          colorClass="bg-primary"
          href="/import"
        />
        <StatCard
          title="今日约见"
          value={stats.swipedToday}
          description="已表态的对象"
          icon={Flame}
          colorClass="bg-accent"
          href="/swipe"
        />
        <StatCard
          title="心动中"
          value={stats.toApply}
          description="等你去撩"
          icon={Heart}
          colorClass="bg-chart-3"
          href="/to-apply"
        />
        <StatCard
          title="已撩出去"
          value={stats.applied}
          description="等回音中..."
          icon={Send}
          colorClass="bg-success"
          href="/applied"
        />
        <StatCard
          title="say no 了"
          value={stats.passed}
          description="眼光很高嘛"
          icon={HeartCrack}
          colorClass="bg-muted-foreground"
        />
      </div>

      {/* Quote */}
      <Card className="border-border/30 bg-secondary/40">
        <CardContent className="pt-6 pb-5">
          <blockquote className="text-center space-y-1">
            <p className="text-lg font-medium text-foreground/80 italic">
              {"\"遇到心仪的工作就像遇到对的人——感觉对了就别犹豫，右滑！\""}
            </p>
            <footer className="text-sm text-muted-foreground">— Linder 红娘团</footer>
          </blockquote>
        </CardContent>
      </Card>
    </div>
  )
}
