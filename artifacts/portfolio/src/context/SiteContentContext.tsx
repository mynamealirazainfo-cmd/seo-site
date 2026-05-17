import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { defaultContent, type ContentMap } from './defaultContent';

interface SiteContentCtx {
  content: ContentMap;
  loading: boolean;
}

const SiteContentContext = createContext<SiteContentCtx>({
  content: defaultContent,
  loading: true,
});

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<ContentMap>(defaultContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/content')
      .then(r => r.json())
      .then((data: Partial<ContentMap>) => {
        setContent(prev => ({
          ...prev,
          ...Object.fromEntries(
            Object.entries(data).map(([k, v]) => [k, { ...(prev as Record<string,unknown>)[k] as object, ...(v as object) }])
          ),
        }) as ContentMap);
      })
      .catch(() => { /* keep defaults */ })
      .finally(() => setLoading(false));
  }, []);

  return (
    <SiteContentContext.Provider value={{ content, loading }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
