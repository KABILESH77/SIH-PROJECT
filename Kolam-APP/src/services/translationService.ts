/**
 * Translation Service
 * Uses Google Translate (free unofficial API)
 * Supports automatic translation of entire website content
 */

export interface TranslationCache {
  [key: string]: {
    [targetLang: string]: string;
  };
}

// Cache translations to avoid repeated API calls
const translationCache: TranslationCache = {};

// Store original texts for restoration
let originalTexts: Map<Element, string> = new Map();
let isTranslated = false;

// Supported languages with their codes
export const supportedLanguages = [
  { code: 'en', name: 'English', native: 'English', flag: '🇺🇸' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
  { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', native: '简体中文', flag: '🇨🇳' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', native: '繁體中文', flag: '🇹🇼' },
  { code: 'ko', name: 'Korean', native: '한국어', flag: '🇰🇷' },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦' },
  { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺' },
  { code: 'pt', name: 'Portuguese', native: 'Português', flag: '🇧🇷' },
  { code: 'it', name: 'Italian', native: 'Italiano', flag: '🇮🇹' },
  { code: 'th', name: 'Thai', native: 'ไทย', flag: '🇹🇭' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu', flag: '🇲🇾' },
];

/**
 * Translate text using Google Translate free API
 */
export async function translateText(
  text: string,
  targetLang: string,
  sourceLang: string = 'auto'
): Promise<string> {
  // Return original if same language or empty
  if (targetLang === sourceLang || targetLang === 'en' && sourceLang === 'en' || !text.trim()) {
    return text;
  }

  // Skip if text is too short or just numbers/symbols
  if (text.length < 2 || /^[\d\s\W]+$/.test(text)) {
    return text;
  }

  // Check cache first
  const cacheKey = `${text}`;
  if (translationCache[cacheKey]?.[targetLang]) {
    return translationCache[cacheKey][targetLang];
  }

  try {
    // Use Google Translate free API
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Translation API request failed');
    }

    const data = await response.json();

    // Google returns nested arrays, extract translated text
    if (data && data[0]) {
      let translatedText = '';
      for (const item of data[0]) {
        if (item[0]) {
          translatedText += item[0];
        }
      }

      if (translatedText) {
        // Cache the result
        if (!translationCache[cacheKey]) {
          translationCache[cacheKey] = {};
        }
        translationCache[cacheKey][targetLang] = translatedText;

        return translatedText;
      }
    }

    throw new Error('Invalid translation response');
  } catch (error) {
    console.warn('Translation failed for:', text.substring(0, 50), error);
    return text;
  }
}

/**
 * Translate multiple texts in batch using Google Translate
 */
export async function translateBatch(
  texts: string[],
  targetLang: string,
  sourceLang: string = 'auto'
): Promise<string[]> {
  // Filter out empty texts and create a map of unique texts
  const uniqueTexts = [...new Set(texts.filter(t => t.trim()))];
  const translationMap: Map<string, string> = new Map();

  // Batch texts together (Google has a limit per request)
  const batchSize = 10;
  for (let i = 0; i < uniqueTexts.length; i += batchSize) {
    const batch = uniqueTexts.slice(i, i + batchSize);
    
    // Translate each text in the batch in parallel
    const promises = batch.map(text => translateText(text, targetLang, sourceLang));
    const results = await Promise.all(promises);
    
    batch.forEach((text, index) => {
      translationMap.set(text, results[index]);
    });

    // Small delay between batches to avoid rate limiting
    if (i + batchSize < uniqueTexts.length) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  // Map results back to original order
  return texts.map(text => translationMap.get(text) || text);
}

/**
 * Get all text nodes from an element
 */
function getTextNodes(element: Element): Text[] {
  const textNodes: Text[] = [];
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        const text = node.textContent?.trim() || '';
        // Skip empty text nodes and those inside script/style
        if (!text || node.parentElement?.tagName === 'SCRIPT' || 
            node.parentElement?.tagName === 'STYLE' ||
            node.parentElement?.tagName === 'NOSCRIPT') {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  let node;
  while (node = walker.nextNode()) {
    textNodes.push(node as Text);
  }
  return textNodes;
}

/**
 * Translate the entire page content
 */
export async function translatePage(
  targetLang: string,
  onProgress?: (progress: number, status: string) => void
): Promise<void> {
  if (targetLang === 'en') {
    // Restore original texts
    restoreOriginalTexts();
    return;
  }

  onProgress?.(0, 'Starting translation...');

  // Get main content area - be more comprehensive
  const mainContent = document.body;
  
  // Collect all translatable elements with expanded selectors
  const translatableElements: Element[] = [];
  
  // Comprehensive selectors for all text content
  const selectors = [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'span', 'a', 'button', 'label',
    'li', 'td', 'th', 'caption',
    'figcaption', 'legend', 'dt', 'dd',
    '[data-translate]', '.card-title', '.card-description',
    '.text-content', '.description',
    // Additional selectors for comprehensive coverage
    'div[class*="title"]', 'div[class*="label"]', 'div[class*="text"]',
    'div[class*="content"]', 'div[class*="description"]', 'div[class*="heading"]',
    'nav span', 'nav a', 'header span', 'header h1', 'header h2', 'header p',
    'footer span', 'footer p', 'footer a',
    '.badge', '[role="heading"]', '[role="button"]', '[role="link"]',
    'strong', 'em', 'b', 'i', 'small', 'mark',
    '[class*="Card"] *', '[class*="card"] *',
    '.btn', '.button', '[type="button"]', '[type="submit"]',
    'option', 'optgroup', 'select option'
  ];

  selectors.forEach(selector => {
    mainContent.querySelectorAll(selector).forEach(el => {
      // Skip if already processed or no text content
      if (!el.hasAttribute('data-original-text') && el.textContent?.trim()) {
        translatableElements.push(el);
      }
    });
  });

  // Also get text nodes directly
  const textNodes = getTextNodes(mainContent);

  onProgress?.(5, `Found ${translatableElements.length} elements and ${textNodes.length} text nodes`);

  // Store original texts and collect texts to translate
  const textsToTranslate: string[] = [];
  const elementTextMap: Map<Element, string> = new Map();
  const textNodeMap: Map<Text, string> = new Map();

  // Process elements
  translatableElements.forEach(el => {
    // Only translate direct text content, not nested elements
    const directText = Array.from(el.childNodes)
      .filter(node => node.nodeType === Node.TEXT_NODE)
      .map(node => node.textContent?.trim())
      .filter(Boolean)
      .join(' ');
    
    if (directText && directText.length > 1) {
      if (!originalTexts.has(el)) {
        originalTexts.set(el, directText);
      }
      elementTextMap.set(el, directText);
      textsToTranslate.push(directText);
    }
  });

  // Process text nodes
  textNodes.forEach(node => {
    const text = node.textContent?.trim();
    if (text && text.length > 1 && !/^[\d\s\W]+$/.test(text)) {
      if (!originalTexts.has(node as any)) {
        originalTexts.set(node as any, text);
      }
      textNodeMap.set(node, text);
      if (!textsToTranslate.includes(text)) {
        textsToTranslate.push(text);
      }
    }
  });

  onProgress?.(10, `Translating ${textsToTranslate.length} unique texts...`);

  // Translate all texts
  const translatedTexts = await translateBatch(textsToTranslate, targetLang);
  
  // Create a translation map
  const translationMap: Map<string, string> = new Map();
  textsToTranslate.forEach((text, i) => {
    translationMap.set(text, translatedTexts[i]);
  });

  onProgress?.(80, 'Applying translations...');

  // Apply translations to elements
  elementTextMap.forEach((originalText, el) => {
    const translatedText = translationMap.get(originalText);
    if (translatedText && translatedText !== originalText) {
      // Find and replace the text node
      Array.from(el.childNodes).forEach(node => {
        if (node.nodeType === Node.TEXT_NODE && node.textContent?.includes(originalText.substring(0, 20))) {
          node.textContent = translatedText;
        }
      });
      el.setAttribute('data-original-text', originalText);
    }
  });

  // Apply translations to text nodes
  textNodeMap.forEach((originalText, node) => {
    const translatedText = translationMap.get(originalText);
    if (translatedText && translatedText !== originalText) {
      node.textContent = translatedText;
    }
  });

  // Also translate placeholders and titles
  mainContent.querySelectorAll('[placeholder]').forEach(async el => {
    const placeholder = el.getAttribute('placeholder');
    if (placeholder) {
      const translated = await translateText(placeholder, targetLang);
      el.setAttribute('placeholder', translated);
    }
  });

  mainContent.querySelectorAll('[title]').forEach(async el => {
    const title = el.getAttribute('title');
    if (title) {
      const translated = await translateText(title, targetLang);
      el.setAttribute('title', translated);
    }
  });

  isTranslated = true;
  onProgress?.(100, 'Translation complete!');
}

/**
 * Restore original texts
 */
export function restoreOriginalTexts(): void {
  originalTexts.forEach((originalText, el) => {
    if (el instanceof Text) {
      el.textContent = originalText;
    } else if (el instanceof Element) {
      Array.from(el.childNodes).forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent = originalText;
        }
      });
      el.removeAttribute('data-original-text');
    }
  });
  originalTexts.clear();
  isTranslated = false;
}

/**
 * Check if page is currently translated
 */
export function isPageTranslated(): boolean {
  return isTranslated;
}

/**
 * Get cached translation if available
 */
export function getCachedTranslation(
  text: string,
  targetLang: string
): string | null {
  return translationCache[text]?.[targetLang] || null;
}

/**
 * Clear translation cache
 */
export function clearTranslationCache(): void {
  Object.keys(translationCache).forEach(key => {
    delete translationCache[key];
  });
}

/**
 * Save translation cache to localStorage
 */
export function saveTranslationCacheToStorage(): void {
  try {
    // Only save last 500 entries to avoid storage limits
    const entries = Object.entries(translationCache).slice(-500);
    localStorage.setItem('kolam-translation-cache', JSON.stringify(Object.fromEntries(entries)));
  } catch (error) {
    console.warn('Failed to save translation cache:', error);
  }
}

/**
 * Load translation cache from localStorage
 */
export function loadTranslationCacheFromStorage(): void {
  try {
    const saved = localStorage.getItem('kolam-translation-cache');
    if (saved) {
      const parsed = JSON.parse(saved);
      Object.assign(translationCache, parsed);
    }
  } catch (error) {
    console.warn('Failed to load translation cache:', error);
  }
}

// Load cache on module init
loadTranslationCacheFromStorage();
