'use client';

import * as React from 'react';
import { useToast } from '@/components/ui/toast';

export function useCopy() {
  const { toast } = useToast();

  return React.useCallback(
    async (text: string, label: string) => {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(textarea);
          if (!ok) {
            throw new Error('execCommand failed');
          }
        }
        toast(`Đã sao chép ${label}`, { tone: 'success' });
        return true;
      } catch {
        toast('Không sao chép được', { tone: 'error' });
        return false;
      }
    },
    [toast]
  );
}
