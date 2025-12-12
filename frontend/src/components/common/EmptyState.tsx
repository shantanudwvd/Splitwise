import React from 'react'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
  title: string
  description?: string
  icon?: React.ReactNode
  className?: string
}

export const EmptyState = ({ title, description, icon, className }: EmptyStateProps) => (
  <div
    className={cn(
      'border-2 border-dashed border-black bg-white p-8',
      className,
    )}
    style={{ textAlign: 'left' }}
  >
    {icon ? (
      <div className="mb-4 text-black/40" style={{ textAlign: 'left' }}>
        {icon}
      </div>
    ) : null}
    <div style={{ textAlign: 'left' }}>
      <p 
        className="text-base font-bold uppercase tracking-[0.08em] text-black"
        style={{ textAlign: 'left' }}
      >
        {title}
      </p>
      {description ? (
        <p 
          className="mt-2 text-sm font-normal leading-relaxed tracking-[-0.01em] text-black/60"
          style={{ textAlign: 'left' }}
        >
          {description}
        </p>
      ) : null}
    </div>
  </div>
)
