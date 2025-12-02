type ToastProps = {
  message: string
  onClose: () => void
}

export const Toast = ({ message, onClose }: ToastProps) => {
  if (!message) return null
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="flex items-center gap-3 rounded-md border border-border/70 bg-card px-4 py-3 shadow-lg">
        <span className="text-sm text-foreground">{message}</span>
        <button
          onClick={onClose}
          aria-label="Close notification"
          className="text-muted-foreground hover:text-foreground transition"
        >
          ×
        </button>
      </div>
    </div>
  )
}
