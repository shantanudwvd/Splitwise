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
      <h1 
        className="text-2xl font-bold text-foreground"
        style={{ textAlign: 'left' }}
      >
        {title}
      </h1>
      {description ? (
        <p 
          className="mt-1 text-muted-foreground"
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
