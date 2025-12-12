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
  <Card className={cn('border-2 border-black bg-white', className)}>
    <CardContent className="p-6" style={{ textAlign: 'left' }}>
      {/* Swiss: Uppercase label, large value */}
      <p 
        className="text-[11px] font-bold uppercase leading-tight tracking-[0.14em] text-black/60"
        style={{ textAlign: 'left' }}
      >
        {label}
      </p>
      <div 
        className="mt-3 text-3xl font-bold leading-none tracking-[-0.02em] text-black md:text-4xl"
        style={{ textAlign: 'left' }}
      >
        {value}
      </div>
      {helperText ? (
        <p 
          className="mt-2 text-xs font-normal leading-relaxed tracking-[-0.01em] text-black/50"
          style={{ textAlign: 'left' }}
        >
          {helperText}
        </p>
      ) : null}
    </CardContent>
  </Card>
)
