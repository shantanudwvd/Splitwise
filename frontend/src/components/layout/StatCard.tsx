import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type StatCardProps = {
  label: string
  value: string
  helperText?: string
  className?: string
}

export const StatCard = ({ label, value, helperText, className }: StatCardProps) => (
  <Card className={cn('', className)}>
    <CardContent className="p-6" style={{ textAlign: 'left' }}>
      <p 
        className="text-sm text-muted-foreground mb-1"
        style={{ textAlign: 'left' }}
      >
        {label}
      </p>
      <div 
        className="text-3xl font-bold text-foreground"
        style={{ textAlign: 'left' }}
      >
        {value}
      </div>
      {helperText ? (
        <p 
          className="mt-2 text-xs text-muted-foreground"
          style={{ textAlign: 'left' }}
        >
          {helperText}
        </p>
      ) : null}
    </CardContent>
  </Card>
)
