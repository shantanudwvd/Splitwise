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
  <Card className={cn('border-2 border-black bg-white', className)}>
    <CardHeader className="border-b-2 border-black p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1" style={{ textAlign: 'left' }}>
          {/* Swiss: Uppercase label with wide letter spacing */}
          <CardTitle 
            className="text-[11px] font-bold uppercase leading-tight tracking-[0.14em] text-black"
            style={{ textAlign: 'left' }}
          >
            {title}
          </CardTitle>
          {description ? (
            <p 
              className="mt-2 text-sm font-normal leading-relaxed tracking-[-0.01em] text-black/60"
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
    <CardContent className={cn('p-6', contentClassName)} style={{ textAlign: 'left' }}>
      {children}
    </CardContent>
  </Card>
)
