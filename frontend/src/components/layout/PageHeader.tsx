import React from 'react'
import { cn } from '@/lib/utils'

type PageHeaderProps = {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export const PageHeader = ({ title, description, action, className }: PageHeaderProps) => (
  <div
    className={cn(
      'mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between',
      className,
    )}
    style={{ textAlign: 'left' }}
  >
    <div className="flex-1">
      {/* Swiss: Large, flush-left, bold typography */}
      <h1 
        className="text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-black md:text-5xl"
        style={{ textAlign: 'left' }}
      >
        {title.toUpperCase()}
      </h1>
      {description ? (
        <p 
          className="mt-4 text-base font-normal leading-relaxed tracking-[-0.01em] text-black/60"
          style={{ textAlign: 'left' }}
        >
          {description}
        </p>
      ) : null}
    </div>
    {action ? (
      <div className="flex items-end" style={{ textAlign: 'left' }}>
        {action}
      </div>
    ) : null}
  </div>
)
