"use client"

import { useState, useMemo } from "react"
import { useJobStore } from "@/lib/store"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Empty } from "@/components/ui/empty"
import { toast } from "sonner"
import Link from "next/link"
import { 
  Search, 
  ExternalLink, 
  Undo2,
  Building2,
  MapPin,
  Calendar,
  Send,
  Heart,
  Star
} from "lucide-react"
import type { Job } from "@/lib/types"

export default function AppliedPage() {
  const jobs = useJobStore((state) => state.jobs)
  const undoApplied = useJobStore((state) => state.undoApplied)
  const [searchQuery, setSearchQuery] = useState("")

  const appliedJobs = useMemo(() => 
    jobs.filter(j => j.status === 'applied')
      .sort((a, b) => new Date(b.appliedAt || 0).getTime() - new Date(a.appliedAt || 0).getTime()),
    [jobs]
  )

  const filteredJobs = useMemo(() => {
    if (!searchQuery) return appliedJobs
    const q = searchQuery.toLowerCase()
    return appliedJobs.filter(job => 
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.city?.toLowerCase().includes(q)
    )
  }, [appliedJobs, searchQuery])

  const handleUndo = (job: Job) => {
    undoApplied(job.id)
    toast.info("收回了~没事，重新考虑也行", {
      description: `${job.title} 移回心动清单`,
    })
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleDateString("zh-CN", {
      month: "short",
      day: "numeric",
    })
  }

  const todayCount = useMemo(() => appliedJobs.filter(j => {
    return new Date(j.appliedAt || 0).toDateString() === new Date().toDateString()
  }).length, [appliedJobs])

  const weekCount = useMemo(() => appliedJobs.filter(j => {
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7)
    return new Date(j.appliedAt || 0) >= weekAgo
  }).length, [appliedJobs])

  if (appliedJobs.length === 0) {
    return (
      <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-foreground">已撩</h1>
          <p className="text-muted-foreground mt-2">撩出去的简历都在这里，等回音吧</p>
        </div>
        <Empty icon={Send} title="还没撩任何人" description="去心动清单里挑一个撩出去~">
          <Button asChild>
            <Link href="/to-apply">
              <Heart className="w-4 h-4 mr-2" />
              去心动清单
            </Link>
          </Button>
        </Empty>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl"
            style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}>
            <Send className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-4xl font-black text-foreground">已撩</h1>
        </div>
        <p className="text-muted-foreground">
          共撩出去 <span className="text-foreground font-bold">{appliedJobs.length}</span> 个，静待佳音
        </p>
      </div>

      {/* Stats pills */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/60 border border-border/40">
          <span className="text-2xl font-black text-primary">{appliedJobs.length}</span>
          <span className="text-sm text-muted-foreground">总计</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/60 border border-border/40">
          <span className="text-2xl font-black text-foreground">{todayCount}</span>
          <span className="text-sm text-muted-foreground">今日撩出</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/60 border border-border/40">
          <span className="text-2xl font-black text-foreground">{weekCount}</span>
          <span className="text-sm text-muted-foreground">本周撩出</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="找找你撩过的某人..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-secondary/50 border-border/50"
        />
      </div>

      {/* Table */}
      <Card className="border-border/40">
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader>
              <TableRow className="border-border/40 hover:bg-transparent">
                <TableHead className="text-muted-foreground font-semibold">岗位</TableHead>
                <TableHead className="text-muted-foreground font-semibold">公司</TableHead>
                <TableHead className="hidden md:table-cell text-muted-foreground font-semibold">城市</TableHead>
                <TableHead className="hidden lg:table-cell text-muted-foreground font-semibold">撩出时间</TableHead>
                <TableHead className="text-right text-muted-foreground font-semibold">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredJobs.map((job) => (
                <TableRow key={job.id} className="border-border/30 hover:bg-secondary/30 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{job.title}</span>
                      {job.isSenior && (
                        <Badge variant="outline" className="text-accent border-accent/40 text-xs">
                          <Star className="w-3 h-3 mr-0.5" />
                          精英
                        </Badge>
                      )}
                    </div>
                    {job.salary && (
                      <span className="text-xs text-accent font-semibold">{job.salary}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      {job.company}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {job.city ? (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {job.city}
                      </div>
                    ) : "-"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      {formatDate(job.appliedAt)}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {job.link && (
                        <Button variant="ghost" size="sm" onClick={() => window.open(job.link, "_blank")}
                          className="h-8 w-8 p-0 hover:text-primary">
                          <ExternalLink className="w-4 h-4" />
                          <span className="sr-only">查看</span>
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleUndo(job)}
                        className="text-muted-foreground hover:text-foreground h-8 px-2">
                        <Undo2 className="w-4 h-4 mr-1" />
                        <span className="hidden sm:inline text-xs">收回</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>

      {filteredJobs.length === 0 && searchQuery && (
        <div className="text-center py-10 text-muted-foreground">没撩过这个，换个词找找</div>
      )}
    </div>
  )
}
