"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useJobStore } from "@/lib/store"
import type { Job } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle2, 
  Trash2,
  Flame,
  AlertCircle
} from "lucide-react"
import * as XLSX from "xlsx"

interface PreviewJob {
  company: string
  title: string
  link?: string
  description?: string
  postedDate?: string
  salary?: string
  type?: string
  city?: string
  sourceUrl?: string
  isSenior?: boolean
}

export default function ImportPage() {
  const router = useRouter()
  const addJobs = useJobStore((state) => state.addJobs)
  const [isDragging, setIsDragging] = useState(false)
  const [previewJobs, setPreviewJobs] = useState<PreviewJob[]>([])
  const [fileName, setFileName] = useState<string>("")
  const [isProcessing, setIsProcessing] = useState(false)

  const processFile = useCallback(async (file: File) => {
    setIsProcessing(true)
    setFileName(file.name)
    
    try {
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: "array" })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as Record<string, string | number | boolean>[]

      const jobs: PreviewJob[] = jsonData.map((row) => ({
        company: String(row.company || row.Company || row["公司"] || ""),
        title: String(row.title || row.Title || row["职位"] || row["标题"] || ""),
        link: String(row.link || row.Link || row.url || row.URL || row["链接"] || ""),
        description: String(row.description || row.Description || row["描述"] || row["职位描述"] || ""),
        postedDate: String(row.posted_date || row.postedDate || row["发布日期"] || row["日期"] || ""),
        salary: String(row.salary || row.Salary || row["薪资"] || row["工资"] || ""),
        type: String(row.type || row.Type || row["类型"] || row["工作类型"] || ""),
        city: String(row.city || row.City || row["城市"] || row["地点"] || ""),
        sourceUrl: String(row.source_url || row.sourceUrl || row["来源"] || ""),
        isSenior: Boolean(row.is_senior || row.isSenior || row["高级"] || false),
      })).filter(job => job.company || job.title)

      setPreviewJobs(jobs)
      toast.success(`扫到 ${jobs.length} 个对象，看看有没有缘分的`)
    } catch (error) {
      console.error("Error parsing file:", error)
      toast.error("这文件不对劲，换一个试试")
    } finally {
      setIsProcessing(false)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(true)
  }, [])
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv'))) {
      processFile(file)
    } else {
      toast.error("只接受 Excel / CSV，不然没法介绍对象")
    }
  }, [processFile])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }, [processFile])

  const handleConfirmImport = () => {
    addJobs(previewJobs)
    toast.success(`${previewJobs.length} 个对象入库！快去约~`)
    setPreviewJobs([])
    setFileName("")
    router.push("/swipe")
  }

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-black text-foreground">找对象</h1>
        <p className="text-muted-foreground mt-2">
          把 Excel 扔进来，帮你批量导入相亲名单
        </p>
      </div>

      {previewJobs.length === 0 ? (
        <Card
          className={`border-2 border-dashed transition-all duration-300 ${
            isDragging 
              ? "border-primary bg-primary/5 scale-[1.01]" 
              : "border-border/50 hover:border-primary/40"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <CardContent className="flex flex-col items-center justify-center py-24">
            <div className={`p-6 rounded-2xl mb-6 transition-all duration-300 ${
              isDragging ? "bg-primary/20" : "bg-secondary/50"
            }`}>
              {isProcessing ? (
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              ) : (
                <FileSpreadsheet className={`w-12 h-12 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
              )}
            </div>
            
            <h3 className="text-2xl font-black mb-2">
              {isProcessing ? "找对象中..." : "把名单拖进来"}
            </h3>
            <p className="text-muted-foreground mb-6 text-center max-w-sm">
              支持 .xlsx / .xls / .csv<br />
              需要有 company、title 等字段
            </p>
            
            <div className="flex items-center gap-4">
              <span className="text-muted-foreground text-sm">或者</span>
              <Button asChild size="lg" className="font-bold"
                style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}>
                <label className="cursor-pointer">
                  <Upload className="w-4 h-4 mr-2" />
                  手动选文件
                  <input type="file" className="hidden" accept=".xlsx,.xls,.csv" onChange={handleFileSelect} />
                </label>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {/* File Info */}
          <Card className="border-border/40">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl"
                    style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}>
                    <FileSpreadsheet className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-bold">{fileName}</CardTitle>
                    <CardDescription>
                      发现 <span className="font-bold text-foreground">{previewJobs.length}</span> 个潜在对象
                    </CardDescription>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="border-border/50" onClick={() => { setPreviewJobs([]); setFileName("") }}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    重来
                  </Button>
                  <Button onClick={handleConfirmImport} className="font-bold"
                    style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    确认入库
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Preview */}
          <Card className="border-border/40">
            <CardHeader>
              <CardTitle className="text-base font-bold">预览相亲名单</CardTitle>
              <CardDescription>确认没问题再入库</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[450px] rounded-lg border border-border/40">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/40 hover:bg-transparent">
                      <TableHead className="w-[50px] text-muted-foreground">#</TableHead>
                      <TableHead className="text-muted-foreground">公司</TableHead>
                      <TableHead className="text-muted-foreground">岗位</TableHead>
                      <TableHead className="text-muted-foreground">城市</TableHead>
                      <TableHead className="text-muted-foreground">薪资</TableHead>
                      <TableHead className="text-muted-foreground">类型</TableHead>
                      <TableHead className="text-muted-foreground">级别</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewJobs.map((job, i) => (
                      <TableRow key={i} className="border-border/30 hover:bg-secondary/30">
                        <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                        <TableCell className="font-semibold">{job.company || "-"}</TableCell>
                        <TableCell>{job.title || "-"}</TableCell>
                        <TableCell className="text-muted-foreground">{job.city || "-"}</TableCell>
                        <TableCell>
                          {job.salary 
                            ? <Badge className="bg-accent/20 text-accent border-accent/30 text-xs">{job.salary}</Badge> 
                            : <span className="text-muted-foreground">-</span>}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{job.type || "-"}</TableCell>
                        <TableCell>
                          {job.isSenior 
                            ? <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">精英</Badge>
                            : <Badge variant="outline" className="border-border/50 text-muted-foreground text-xs">普通</Badge>}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Button size="lg" onClick={handleConfirmImport} className="px-10 font-bold text-base"
              style={{background: "linear-gradient(135deg, oklch(0.63 0.26 22), oklch(0.72 0.21 40))"}}>
              <Flame className="w-5 h-5 mr-2" />
              入库并开始约！
            </Button>
          </div>
        </div>
      )}

      {/* Help */}
      <Card className="mt-8 border-border/30 bg-secondary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <AlertCircle className="w-4 h-4" />
            支持的字段
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div>
              <h4 className="font-semibold text-foreground mb-2">必备字段</h4>
              <ul className="space-y-1">
                <li>company / 公司</li>
                <li>title / 职位 / 标题</li>
                <li>city / 城市 / 地点</li>
                <li>salary / 薪资 / 工资</li>
                <li>type / 类型 / 工作类型</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-2">加分项</h4>
              <ul className="space-y-1">
                <li>link / url / 链接</li>
                <li>description / 描述 / 职位描述</li>
                <li>posted_date / 发布日期</li>
                <li>is_senior / 高级</li>
                <li>source_url / 来源</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
