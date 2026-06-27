import { useEffect } from 'react';

const SUFFIX = 'EJ Reconciliation';

export function useDocumentTitle(title) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title ? `${title} · ${SUFFIX}` : SUFFIX;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}

export default useDocumentTitle;
