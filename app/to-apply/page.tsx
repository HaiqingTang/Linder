"use client"

import { useState, useMemo } from "react"
import { useJobStore } from "@/lib/store"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Empty } from "@/components/ui/empty"
import { toast } from "sonner"
import Link from "next/link"
import { 
  Search, 
  ExternalLink, 
  Send, 
  Building2,
  MapPin,
  Banknote,
  Briefcase,
  Calendar,
  Star,
  ArrowUpDown,
  Flame,
  Heart
} from "lucide-react"
import type { Job } from "@/lib/types"

type SortOption = "swipedAt" | "company" | "title" | "salary"

export default function ToApplyPage() {
  const jobs = useJobStore((state) => state.jobs)
  const updateJobStatus = useJobStore((state) => state.updateJobStatus)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("swipedAt")
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)

  // 'liked' = 心动了但还没撩出去
  const todoJobs = useMemo(() => jobs.filter(j => j.status === 'liked'), [jobs])

  const filteredAndSortedJobs = useMemo(() => {
    let list = [...todoJobs]
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      list = list.filter(job => 
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.city?.toLowerCase().includes(q) ||
        job.type?.toLowerCase().includes(q)
      )
    }
    
    list.sort((a, b) => {
      switch (sortBy) {
        case "company": return a.company.localeCompare(b.company)
        case "title": return a.title.localeCompare(b.title)
        case "salary": return (b.salary || "").localeCompare(a.salary || "")
        default: return new Date(b.swipedAt || 0).getTime() - new Date(a.swipedAt || 0).getTime()
      }
    })
    
    return list
  }, [todoJobs, searchQuery, sortBy])

  const handleMarkApplied = (job: Job) => {
    updateJobStatus(job.id, "applied")
    toast.success("撩出去了！等回音吧~", {
      description: `${job.title} @ ${job.company}`,
    })
    setSelectedJob(null)
  }

  if (todoJobs.length === 0) {
    return (
      <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-foreground">心动清单</h1>
          <p className="text-muted-foreground mt-2">你看上的对象都在这里</p>
        </div>
        <Empty icon={Heart} title="还没有心动的对象" description="去约一约，先对几个右滑~">
          <Button asChild>
            <Link href="/swipe">
              <Flame className="w-4 h-4 mr-2" />
              去约
            </Link>
          </Button>
        </Empty>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-black text-foreground">心动清单</h1>
        <p className="text-muted-foreground mt-2">
          共 <span className="text-foreground font-bold">{todoJobs.length}</span> 个让你心动的对象，该出手了
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜一搜你的心动对象..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-secondary/50 border-border/50"
          />
        </div>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
          <SelectTrigger className="w-full md:w-44 bg-secondary/50 border-border/50">
            <ArrowUpDown className="w-4 h-4 mr-2 shrink-0" />
            <SelectValue placeholder="排序" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="swipedAt">最近心动</SelectItem>
            <SelectItem value="company">公司名</SelectItem>
            <SelectItem value="title">岗位名</SelectItem>
            <SelectItem value="salary">薪资</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Job List */}
      <div className="grid gap-3">
        {filteredAndSortedJobs.map((job) => (
          <Card 
            key={job.id} 
            className="border-border/40 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer group"
            onClick={() => setSelectedJob(job)}
          >
            <CardContent className="p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h3 className="text-base font-bold truncate">{job.title}</h3>
                    {job.isSenior && (
                      <Badge className="bg-accent/20 text-accent border-accent/30 shrink-0 text-xs">
                        <Star className="w-3 h-3 mr-1" />
                        精英
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {job.company}
                    </span>
                    {job.city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.city}
                      </span>
                    )}
                    {job.salary && (
                      <span className="flex items-center gap-1 text-accent font-semibold">
                        <Banknote className="w-3.5 h-3.5" />
                        {job.salary}
                      </span>
                    )}
                    {job.type && (
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5" />
                        {job.type}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2 shrink-0">
                  {job.link && (
                    <Button 
                      variant="outline"
                      size="sm"
                      className="border-border/50 hover:border-primary/50"
                      onClick={(e) => { e.stopPropagation(); window.open(job.link, "_blank") }}
                    >
                      <ExternalLink className="w-4 h-4 mr-1.5" />
                      看看
                    </Button>
                  )}
                  <Button 
                    size="sm"
                    className="font-bold"
                    style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}
                    onClick={(e) => { e.stopPropagation(); handleMarkApplied(job) }}
                  >
                    <Send className="w-4 h-4 mr-1.5" />
                    撩出去
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAndSortedJobs.length === 0 && searchQuery && (
        <Card className="p-8 text-center border-border/40">
          <p className="text-muted-foreground">没找到这个对象，换个关键词试试？</p>
        </Card>
      )}

      {/* Job Detail Dialog */}
      <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] border-border/50">
          {selectedJob && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3">
                  <DialogTitle className="text-xl font-black">{selectedJob.title}</DialogTitle>
                  {selectedJob.isSenior && (
                    <Badge className="bg-accent/20 text-accent border-accent/30">
                      <Star className="w-3 h-3 mr-1" />
                      精英
                    </Badge>
                  )}
                </div>
                <DialogDescription className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  {selectedJob.company}
                </DialogDescription>
              </DialogHeader>
              
              <ScrollArea className="max-h-[50vh]">
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    {selectedJob.city && (
                      <div className="flex items-center gap-2 text-muted-foreground text-sm">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>{selectedJob.city}</span>
                      </div>
                    )}
                    {selectedJob.type && (
                      <div className="flex items-center gap-2 text-muted-foreground text-sm">
                        <Briefcase className="w-4 h-4 text-primary" />
                        <span>{selectedJob.type}</span>
                      </div>
                    )}
                    {selectedJob.salary && (
                      <div className="flex items-center gap-2 text-sm">
                        <Banknote className="w-4 h-4 text-accent" />
                        <span className="font-bold text-accent">{selectedJob.salary}</span>
                      </div>
                    )}
                    {selectedJob.postedDate && (
                      <div className="flex items-center gap-2 text-muted-foreground text-sm">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{selectedJob.postedDate}</span>
                      </div>
                    )}
                  </div>
                  {selectedJob.description && (
                    <div>
                      <h4 className="font-bold mb-2">TA的自我介绍</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed">
                        {selectedJob.description}
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <DialogFooter className="flex-col sm:flex-row gap-2">
                {selectedJob.link && (
                  <Button variant="outline" className="border-border/50" onClick={() => window.open(selectedJob.link, "_blank")}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    看原帖
                  </Button>
                )}
                <Button 
                  className="font-bold"
                  style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}
                  onClick={() => handleMarkApplied(selectedJob)}
                >
                  <Send className="w-4 h-4 mr-2" />
                  撩出去！
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
