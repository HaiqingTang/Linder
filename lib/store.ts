"use client"

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Job, JobStatus, DailyStats } from './types'

interface JobStore {
  jobs: Job[]
  addJobs: (jobs: Omit<Job, 'id' | 'status' | 'importedAt'>[]) => void
  updateJobStatus: (id: string, status: JobStatus) => void
  undoApplied: (id: string) => void
  clearAllJobs: () => void
}

const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

const isToday = (dateString: string) => {
  const date = new Date(dateString)
  const today = new Date()
  return date.toDateString() === today.toDateString()
}

export const useJobStore = create<JobStore>()(
  persist(
    (set, get) => ({
      jobs: [],
      
      addJobs: (newJobs) => {
        const jobsWithMeta = newJobs.map(job => ({
          ...job,
          id: generateId(),
          status: 'new' as JobStatus,
          importedAt: new Date().toISOString(),
        }))
        set((state) => ({ jobs: [...state.jobs, ...jobsWithMeta] }))
      },
      
      updateJobStatus: (id, status) => {
        set((state) => ({
          jobs: state.jobs.map(job => 
            job.id === id 
              ? { 
                  ...job, 
                  status,
                  swipedAt: status === 'passed' || status === 'liked' ? new Date().toISOString() : job.swipedAt,
                  appliedAt: status === 'applied' ? new Date().toISOString() : job.appliedAt,
                }
              : job
          )
        }))
      },
      
      undoApplied: (id) => {
        set((state) => ({
          jobs: state.jobs.map(job => 
            job.id === id 
              ? { ...job, status: 'liked' as JobStatus, appliedAt: undefined }
              : job
          )
        }))
      },
      
      clearAllJobs: () => set({ jobs: [] }),
    }),
    {
      name: 'linder-jobs-storage',
    }
  )
)
