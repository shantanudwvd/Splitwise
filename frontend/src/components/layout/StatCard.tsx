import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type StatCardProps = {
  label: string
  value: string
  helperText?: string
  className?: string
}

export const StatCard = ({ label, value, helperText, className }: StatCardProps) => (
  <Card className={cn('border-border/60 bg-background/60', className)}>
    <CardContent className="pt-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <div className="text-lg font-semibold leading-6">{value}</div>
      {helperText ? <p className="mt-1 text-xs text-muted-foreground">{helperText}</p> : null}
    </CardContent>
  </Card>
)
