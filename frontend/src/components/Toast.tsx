type ToastProps = {
  message: string
  onClose: () => void
}

export const Toast = ({ message, onClose }: ToastProps) => {
  if (!message) return null
  return (
    <div className="toast">
      <span>{message}</span>
      <button className="toast__close" onClick={onClose} aria-label="Close notification">
        ×
      </button>
    </div>
  )
}
