// type: 'error' | 'success' | 'info'
export default function Message({ type = 'info', children }) {
  return <div className={`message message-${type}`} role={type === 'error' ? 'alert' : 'status'}>{children}</div>;
}
