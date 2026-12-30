import { useEffect, useState } from 'react';

// Keep the catalog and activities in the same language for this tab only.
export function useEnglish() {
  const [english, setEnglish] = useState(() => {
    try {
      return sessionStorage.getItem('maya-language') === 'en';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    document.documentElement.lang = english ? 'en' : 'es-MX';
    document.title = english ? 'Maya Archaeoastronomy' : 'Arqueoastronomía Maya';
  }, [english]);
  function select(value: boolean) {
    setEnglish(value);
    try {
      sessionStorage.setItem('maya-language', value ? 'en' : 'es');
    } catch {
      // School browser policies may disable storage. Local controls still work.
    }
  }
  return [english, select] as const;
}
