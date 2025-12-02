import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type SectionCardProps = {
  title: string
  description?: string
  badge?: React.ReactNode
  children: React.ReactNode
  className?: string
  contentClassName?: string
}

export const SectionCard = ({
  title,
  description,
  badge,
  children,
  className,
  contentClassName,
}: SectionCardProps) => (
  <Card className={cn('border-border/60 bg-card/60', className)}>
    <CardHeader className="flex flex-col gap-2 p-4 pb-3 sm:flex-row sm:items-start sm:justify-between md:p-6 md:pb-4">
      <div className="space-y-1">
        <CardTitle className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription className="text-sm text-muted-foreground">{description}</CardDescription>
        ) : null}
      </div>
      {badge ? <div className="pt-1">{badge}</div> : null}
    </CardHeader>
    <CardContent className={cn('pt-0', contentClassName)}>{children}</CardContent>
  </Card>
)
