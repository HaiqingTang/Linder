export type JobStatus = 'new' | 'passed' | 'liked' | 'applied'

export interface Job {
  id: string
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
  status: JobStatus
  importedAt: string
  swipedAt?: string
  appliedAt?: string
}

export interface DailyStats {
  importedToday: number
  swipedToday: number
  toApply: number
  applied: number
  passed: number
}
