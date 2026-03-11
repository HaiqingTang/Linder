"use client"

import { cn } from "@/lib/utils"

interface LinderLogoProps {
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
  showText?: boolean
}

export function LinderLogo({ size = "md", className, showText = true }: LinderLogoProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-14 h-14",
    xl: "w-20 h-20",
  }

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
    xl: "text-4xl",
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn("relative", sizeClasses[size])}>
        {/* Flame SVG inspired by Tinder */}
        <svg
          viewBox="0 0 100 120"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer flame gradient */}
          <defs>
            <linearGradient id="flameGradient" x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#FF6B35" />
              <stop offset="50%" stopColor="#FF4458" />
              <stop offset="100%" stopColor="#FD267A" />
            </linearGradient>
            <linearGradient id="innerFlameGradient" x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#FFB347" />
              <stop offset="100%" stopColor="#FF6B35" />
            </linearGradient>
          </defs>
          
          {/* Main flame shape */}
          <path
            d="M50 5
               C30 25, 10 45, 10 75
               C10 95, 25 115, 50 115
               C75 115, 90 95, 90 75
               C90 45, 70 25, 50 5
               Z"
            fill="url(#flameGradient)"
          />
          
          {/* Inner flame */}
          <path
            d="M50 35
               C40 50, 30 60, 30 80
               C30 95, 38 105, 50 105
               C62 105, 70 95, 70 80
               C70 60, 60 50, 50 35
               Z"
            fill="url(#innerFlameGradient)"
          />
          
          {/* LinkedIn "in" text */}
          <text
            x="50"
            y="82"
            textAnchor="middle"
            fill="white"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="700"
            fontSize="28"
          >
            in
          </text>
        </svg>
      </div>
      
      {showText && (
        <span className={cn(
          "font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent",
          textSizeClasses[size]
        )}>
          Linder
        </span>
      )}
    </div>
  )
}
