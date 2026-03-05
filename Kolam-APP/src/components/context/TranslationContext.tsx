/**
 * Translation Context
 * Provides automatic translation functionality across the entire application
 * Uses Google Translate free API
 */

import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { 
  translateText, 
  translatePage,
  restoreOriginalTexts,
  isPageTranslated,
  supportedLanguages, 
  saveTranslationCacheToStorage,
  loadTranslationCacheFromStorage 
} from '../../services/translationService';

export interface TranslationContextType {
  currentLanguage: string;
  setCurrentLanguage: (lang: string) => void;
  translate: (text: string) => Promise<string>;
  translateSync: (text: string) => string;
  isTranslating: boolean;
  translationProgress: number;
  translationStatus: string;
  supportedLanguages: typeof supportedLanguages;
  autoTranslate: boolean;
  setAutoTranslate: (enabled: boolean) => void;
  translatedTexts: Record<string, string>;
  translateCurrentPage: () => Promise<void>;
  restorePage: () => void;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};

interface TranslationProviderProps {
  children: React.ReactNode;
}

export const TranslationProvider: React.FC<TranslationProviderProps> = ({ children }) => {
  const [currentLanguage, setCurrentLanguageState] = useState<string>(() => {
    try {
      return localStorage.getItem('kolam-translation-language') || 'en';
    } catch {
      return 'en';
    }
  });

  const [autoTranslate, setAutoTranslateState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('kolam-auto-translate') === 'true';
    } catch {
      return false;
    }
  });

  const [isTranslating, setIsTranslating] = useState(false);
  const [translationProgress, setTranslationProgress] = useState(0);
  const [translationStatus, setTranslationStatus] = useState('');
  const [translatedTexts, setTranslatedTexts] = useState<Record<string, string>>({});
  const lastTranslatedLang = useRef<string>('en');
  const isInitialMount = useRef(true);

  // Load cache on mount
  useEffect(() => {
    loadTranslationCacheFromStorage();
  }, []);

  // Save language preference
  const setCurrentLanguage = useCallback((lang: string) => {
    setCurrentLanguageState(lang);
    try {
      localStorage.setItem('kolam-translation-language', lang);
    } catch (error) {
      console.warn('Failed to save language preference:', error);
    }
  }, []);

  // Save auto-translate preference
  const setAutoTranslate = useCallback((enabled: boolean) => {
    setAutoTranslateState(enabled);
    try {
      localStorage.setItem('kolam-auto-translate', String(enabled));
    } catch (error) {
      console.warn('Failed to save auto-translate preference:', error);
    }
  }, []);

  // Translate the current page using Google Translate
  const translateCurrentPage = useCallback(async () => {
    if (currentLanguage === 'en') {
      restoreOriginalTexts();
      lastTranslatedLang.current = 'en';
      return;
    }

    setIsTranslating(true);
    setTranslationProgress(0);
    setTranslationStatus('Starting translation...');

    try {
      await translatePage(currentLanguage, (progress, status) => {
        setTranslationProgress(progress);
        setTranslationStatus(status);
      });
      
      lastTranslatedLang.current = currentLanguage;
      saveTranslationCacheToStorage();
    } catch (error) {
      console.error('Page translation failed:', error);
      setTranslationStatus('Translation failed');
    } finally {
      setIsTranslating(false);
      setTimeout(() => {
        setTranslationProgress(0);
        setTranslationStatus('');
      }, 2000);
    }
  }, [currentLanguage]);

  // Restore page to original language (English)
  const restorePage = useCallback(() => {
    restoreOriginalTexts();
    setCurrentLanguage('en');
    lastTranslatedLang.current = 'en';
  }, [setCurrentLanguage]);

  // Async translation function for single text
  const translate = useCallback(async (text: string): Promise<string> => {
    if (currentLanguage === 'en' || !text.trim()) {
      return text;
    }

    // Check if already translated
    const cacheKey = `${text}:${currentLanguage}`;
    if (translatedTexts[cacheKey]) {
      return translatedTexts[cacheKey];
    }

    try {
      const translated = await translateText(text, currentLanguage, 'auto');
      setTranslatedTexts(prev => ({ ...prev, [cacheKey]: translated }));
      saveTranslationCacheToStorage();
      return translated;
    } catch (error) {
      console.warn('Translation error:', error);
      return text;
    }
  }, [currentLanguage, translatedTexts]);

  // Sync translation (returns cached or original)
  const translateSync = useCallback((text: string): string => {
    if (currentLanguage === 'en' || !text.trim()) {
      return text;
    }

    const cacheKey = `${text}:${currentLanguage}`;
    return translatedTexts[cacheKey] || text;
  }, [currentLanguage, translatedTexts]);

  // Auto-translate when language changes (if auto-translate is enabled)
  useEffect(() => {
    // Skip initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false;
      // But still translate if auto-translate is on and not English
      if (autoTranslate && currentLanguage !== 'en') {
        // Small delay to let page render first
        const timer = setTimeout(() => {
          translateCurrentPage();
        }, 500);
        return () => clearTimeout(timer);
      }
      return;
    }

    if (!autoTranslate) return;
    
    // Translate if language changed
    if (currentLanguage !== lastTranslatedLang.current) {
      // Small delay to let page content settle
      const timer = setTimeout(() => {
        translateCurrentPage();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [currentLanguage, autoTranslate, translateCurrentPage]);

  // Also translate on navigation/route change
  useEffect(() => {
    if (!autoTranslate || currentLanguage === 'en') return;

    const handleRouteChange = () => {
      // Delay to let new page content render
      setTimeout(() => {
        translateCurrentPage();
      }, 500);
    };

    // Listen for URL changes
    window.addEventListener('popstate', handleRouteChange);
    
    // Create a MutationObserver to detect significant DOM changes
    const observer = new MutationObserver((mutations) => {
      // Check if there are significant changes (new content added)
      const hasSignificantChanges = mutations.some(mutation => 
        mutation.addedNodes.length > 0 && 
        Array.from(mutation.addedNodes).some(node => 
          node.nodeType === Node.ELEMENT_NODE && 
          (node as Element).querySelectorAll?.('h1, h2, h3, p, span').length > 0
        )
      );

      if (hasSignificantChanges && !isTranslating) {
        // Debounce translation
        setTimeout(() => {
          if (!isPageTranslated()) {
            translateCurrentPage();
          }
        }, 1000);
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      observer.disconnect();
    };
  }, [autoTranslate, currentLanguage, translateCurrentPage, isTranslating]);

  const contextValue = useMemo(() => ({
    currentLanguage,
    setCurrentLanguage,
    translate,
    translateSync,
    isTranslating,
    translationProgress,
    translationStatus,
    supportedLanguages,
    autoTranslate,
    setAutoTranslate,
    translatedTexts,
    translateCurrentPage,
    restorePage,
  }), [
    currentLanguage,
    setCurrentLanguage,
    translate,
    translateSync,
    isTranslating,
    translationProgress,
    translationStatus,
    autoTranslate,
    setAutoTranslate,
    translatedTexts,
    translateCurrentPage,
    restorePage,
  ]);

  return (
    <TranslationContext.Provider value={contextValue}>
      {children}
    </TranslationContext.Provider>
  );
};

/**
 * Hook to translate a text and get the result
 * Automatically triggers translation when language changes
 */
export const useTranslatedText = (text: string): string => {
  const { currentLanguage, translate, translatedTexts } = useTranslation();
  const [translated, setTranslated] = useState(text);

  useEffect(() => {
    if (currentLanguage === 'en') {
      setTranslated(text);
      return;
    }

    const cacheKey = `${text}:${currentLanguage}`;
    if (translatedTexts[cacheKey]) {
      setTranslated(translatedTexts[cacheKey]);
      return;
    }

    translate(text).then(setTranslated);
  }, [text, currentLanguage, translate, translatedTexts]);

  return translated;
};

export default TranslationContext;
