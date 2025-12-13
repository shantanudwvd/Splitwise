import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  <Card className={cn('', className)}>
    <CardHeader className="border-b border-border">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1" style={{ textAlign: 'left' }}>
          <CardTitle 
            className="font-semibold text-foreground"
            style={{ textAlign: 'left' }}
          >
            {title}
          </CardTitle>
          {description ? (
            <p 
              className="mt-2 text-sm text-muted-foreground"
              style={{ textAlign: 'left' }}
            >
              {description}
            </p>
          ) : null}
        </div>
        {badge ? (
          <div className="flex-shrink-0" style={{ textAlign: 'left' }}>
            {badge}
          </div>
        ) : null}
      </div>
    </CardHeader>
    <CardContent className={cn('', contentClassName)} style={{ textAlign: 'left' }}>
      {children}
    </CardContent>
  </Card>
)
