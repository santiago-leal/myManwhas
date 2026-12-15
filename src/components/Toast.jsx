import { useEffect } from 'react';

/** Aviso breve que confirma una acción. Se oculta solo. */
export default function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDone, 4500);
    return () => clearTimeout(timer);
  }, [message, onDone]);

  if (!message) return null;
  return <div className="toast" role="status" aria-live="polite">{message}</div>;
}
