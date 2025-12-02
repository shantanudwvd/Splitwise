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
      'mb-6 flex flex-col gap-3 md:mb-8 md:flex-row md:items-center md:justify-between',
      className,
    )}
  >
    <div>
      <h1 className="text-xl font-semibold tracking-tight md:text-2xl">{title}</h1>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    </div>
    {action ? <div className="flex items-center gap-2">{action}</div> : null}
  </div>
)
