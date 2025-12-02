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
      'flex flex-col gap-2 rounded-lg border border-dashed border-border/70 bg-muted/10 p-4 text-sm text-muted-foreground',
      className,
    )}
  >
    {icon ? <div className="text-foreground/70">{icon}</div> : null}
    <div>
      <p className="font-medium text-foreground">{title}</p>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    </div>
  </div>
)
