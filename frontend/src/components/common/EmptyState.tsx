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
      'border border-dashed border-border bg-card rounded-xl p-8 text-center',
      className,
    )}
  >
    {icon ? (
      <div className="mb-4 text-muted-foreground flex justify-center">
        {icon}
      </div>
    ) : null}
    <div>
      <p className="text-base font-medium text-foreground">
        {title}
      </p>
      {description ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  </div>
)
