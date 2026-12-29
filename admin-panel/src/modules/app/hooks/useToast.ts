import { useCallback, useEffect, useState } from 'react';

export function useToast(duration = 2800) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return undefined;
    const timeoutId = window.setTimeout(() => setMessage(''), duration);
    return () => window.clearTimeout(timeoutId);
  }, [duration, message]);

  const notify = useCallback((nextMessage: string) => setMessage(nextMessage), []);
  return { message, notify };
}
