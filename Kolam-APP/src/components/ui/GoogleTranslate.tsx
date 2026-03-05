import React, { useEffect, useState, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { 
  Accessibility, 
  Globe, 
  ZoomIn, 
  ZoomOut, 
  Contrast, 
  Sun, 
  Link2, 
  Type, 
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  X
} from 'lucide-react';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'gu', name: 'ગુજરાતી (Gujarati)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'or', name: 'ଓଡ଼ିଆ (Odia)' },
  { code: 'ur', name: 'اردو (Urdu)' },
  { code: 'sa', name: 'संस्कृतम् (Sanskrit)' },
  { code: 'fr', name: 'Français (French)' },
  { code: 'de', name: 'Deutsch (German)' },
  { code: 'es', name: 'Español (Spanish)' },
  { code: 'pt', name: 'Português (Portuguese)' },
  { code: 'it', name: 'Italiano (Italian)' },
  { code: 'ja', name: '日本語 (Japanese)' },
  { code: 'ko', name: '한국어 (Korean)' },
  { code: 'zh-CN', name: '中文 (Chinese)' },
  { code: 'ar', name: 'العربية (Arabic)' },
  { code: 'ru', name: 'Русский (Russian)' },
  { code: 'th', name: 'ไทย (Thai)' },
  { code: 'vi', name: 'Tiếng Việt (Vietnamese)' },
];

interface AccessibilityState {
  fontSize: number;
  grayscale: boolean;
  highContrast: boolean;
  negativeContrast: boolean;
  lightBackground: boolean;
  linksUnderline: boolean;
  readableFont: boolean;
}

const defaultState: AccessibilityState = {
  fontSize: 100,
  grayscale: false,
  highContrast: false,
  negativeContrast: false,
  lightBackground: false,
  linksUnderline: false,
  readableFont: false,
};

const GoogleTranslate: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);
  const [currentLang, setCurrentLang] = useState('en');
  const [accessibilityState, setAccessibilityState] = useState<AccessibilityState>(() => {
    const saved = localStorage.getItem('accessibilityState');
    return saved ? JSON.parse(saved) : defaultState;
  });

  // Apply accessibility styles
  const applyAccessibilityStyles = useCallback((state: AccessibilityState) => {
    const root = document.documentElement;
    const body = document.body;

    // Font size
    root.style.fontSize = `${state.fontSize}%`;

    // Apply filter classes to html element instead of body to avoid affecting fixed positioned elements
    // Remove all filter classes first
    root.classList.remove('accessibility-grayscale', 'accessibility-high-contrast', 'accessibility-negative-contrast');
    
    // Grayscale, High Contrast, Negative Contrast - use classes instead of inline styles
    if (state.grayscale) {
      root.classList.add('accessibility-grayscale');
    } else if (state.highContrast) {
      root.classList.add('accessibility-high-contrast');
    } else if (state.negativeContrast) {
      root.classList.add('accessibility-negative-contrast');
    }

    // Light background
    if (state.lightBackground) {
      body.classList.add('accessibility-light-bg');
    } else {
      body.classList.remove('accessibility-light-bg');
    }

    // Links underline
    if (state.linksUnderline) {
      body.classList.add('accessibility-links-underline');
    } else {
      body.classList.remove('accessibility-links-underline');
    }

    // Readable font
    if (state.readableFont) {
      body.classList.add('accessibility-readable-font');
    } else {
      body.classList.remove('accessibility-readable-font');
    }

    // Save to localStorage
    localStorage.setItem('accessibilityState', JSON.stringify(state));
  }, []);

  useEffect(() => {
    // Add Google Translate script
    const addScript = () => {
      if (document.getElementById('google-translate-script')) return;
      
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    };

    // Initialize Google Translate (hidden)
    (window as any).googleTranslateElementInit = () => {
      new (window as any).google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          autoDisplay: false,
        },
        'google_translate_hidden'
      );
    };

    addScript();

    // Check current language from cookie
    const checkLang = () => {
      const match = document.cookie.match(/googtrans=\/[^/]+\/([^;]+)/);
      if (match && match[1]) {
        setCurrentLang(match[1]);
      }
    };
    checkLang();

    // Add styles to hide Google Translate UI elements and accessibility styles
    const style = document.createElement('style');
    style.id = 'accessibility-custom-styles';
    style.textContent = `
      .goog-te-banner-frame, 
      .skiptranslate,
      #goog-gt-tt,
      .goog-te-balloon-frame,
      .goog-tooltip,
      .VIpgJd-ZVi9od-ORHb-OEVmcd,
      .VIpgJd-ZVi9od-xl07Ob-OEVmcd,
      #google_translate_hidden {
        display: none !important;
        visibility: hidden !important;
        height: 0 !important;
        overflow: hidden !important;
      }
      body { top: 0 !important; }
      html.translated-ltr, html.translated-rtl { margin-top: 0 !important; }
      .goog-text-highlight { background: none !important; box-shadow: none !important; }
      
      /* Filter styles - apply to a wrapper element, not body */
      #root, #__next, .app-wrapper, main {
        transition: filter 0.3s ease;
      }
      
      html.accessibility-grayscale #root,
      html.accessibility-grayscale #__next,
      html.accessibility-grayscale .app-wrapper,
      html.accessibility-grayscale main:not(.accessibility-exempt) {
        filter: grayscale(100%);
      }
      
      html.accessibility-high-contrast #root,
      html.accessibility-high-contrast #__next,
      html.accessibility-high-contrast .app-wrapper,
      html.accessibility-high-contrast main:not(.accessibility-exempt) {
        filter: contrast(1.5);
      }
      
      html.accessibility-negative-contrast #root,
      html.accessibility-negative-contrast #__next,
      html.accessibility-negative-contrast .app-wrapper,
      html.accessibility-negative-contrast main:not(.accessibility-exempt) {
        filter: invert(1) hue-rotate(180deg);
      }
      
      /* Accessibility wrapper is rendered via portal, outside filtered content */
      .accessibility-portal-wrapper {
        position: fixed;
        left: 20px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 2147483647;
        font-family: 'Poppins', sans-serif;
        pointer-events: none;
      }
      
      /* Accessibility styles */
      .accessibility-light-bg {
        background-color: #ffffff !important;
      }
      
      .accessibility-light-bg * {
        background-color: inherit;
      }
      
      .accessibility-links-underline a {
        text-decoration: underline !important;
        text-underline-offset: 3px !important;
      }
      
      .accessibility-readable-font,
      .accessibility-readable-font * {
        font-family: Arial, Helvetica, sans-serif !important;
        letter-spacing: 0.05em !important;
        word-spacing: 0.1em !important;
        line-height: 1.8 !important;
      }
    `;
    
    if (!document.getElementById('accessibility-custom-styles')) {
      document.head.appendChild(style);
    }

    // Apply saved accessibility state
    applyAccessibilityStyles(accessibilityState);

    // Continuously hide the banner
    const interval = setInterval(() => {
      const frame = document.querySelector('.goog-te-banner-frame') as HTMLElement;
      if (frame) frame.style.display = 'none';
      document.body.style.top = '0';
      document.documentElement.style.marginTop = '0';
    }, 300);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyAccessibilityStyles(accessibilityState);
  }, [accessibilityState, applyAccessibilityStyles]);

  const changeLanguage = (langCode: string) => {
    setCurrentLang(langCode);
    setShowLanguages(false);
    
    // Clear existing cookies
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=' + window.location.hostname;
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.' + window.location.hostname;
    
    if (langCode !== 'en') {
      // Set new language cookie
      document.cookie = `googtrans=/en/${langCode}; path=/`;
      document.cookie = `googtrans=/en/${langCode}; path=/; domain=${window.location.hostname}`;
    }
    
    // Reload to apply translation
    window.location.reload();
  };

  const getCurrentLanguageName = () => {
    const lang = languages.find(l => l.code === currentLang);
    return lang ? lang.name.split(' ')[0] : 'English';
  };

  const increaseFontSize = () => {
    setAccessibilityState(prev => ({
      ...prev,
      fontSize: Math.min(prev.fontSize + 10, 150)
    }));
  };

  const decreaseFontSize = () => {
    setAccessibilityState(prev => ({
      ...prev,
      fontSize: Math.max(prev.fontSize - 10, 80)
    }));
  }; 

  const toggleGrayscale = () => {
    setAccessibilityState(prev => ({
      ...prev,
      grayscale: !prev.grayscale,
      highContrast: false,
      negativeContrast: false
    }));
  };

  const toggleHighContrast = () => {
    setAccessibilityState(prev => ({
      ...prev,
      highContrast: !prev.highContrast,
      grayscale: false,
      negativeContrast: false
    }));
  };

  const toggleNegativeContrast = () => {
    setAccessibilityState(prev => ({
      ...prev,
      negativeContrast: !prev.negativeContrast,
      grayscale: false,
      highContrast: false
    }));
  };

  const toggleLightBackground = () => {
    setAccessibilityState(prev => ({
      ...prev,
      lightBackground: !prev.lightBackground
    }));
  };

  const toggleLinksUnderline = () => {
    setAccessibilityState(prev => ({
      ...prev,
      linksUnderline: !prev.linksUnderline
    }));
  };

  const toggleReadableFont = () => {
    setAccessibilityState(prev => ({
      ...prev,
      readableFont: !prev.readableFont
    }));
  };

  const resetAll = () => {
    setAccessibilityState(defaultState);
    localStorage.removeItem('accessibilityState');
  };

  const accessibilityTools = [
    { 
      id: 'translate', 
      label: 'Translate', 
      icon: Globe, 
      action: () => setShowLanguages(true),
      hasSubmenu: true,
      active: currentLang !== 'en'
    },
    { 
      id: 'increase', 
      label: 'Increase Text', 
      icon: ZoomIn, 
      action: increaseFontSize,
      active: accessibilityState.fontSize > 100
    },
    { 
      id: 'decrease', 
      label: 'Decrease Text', 
      icon: ZoomOut, 
      action: decreaseFontSize,
      active: accessibilityState.fontSize < 100
    },
    { 
      id: 'grayscale', 
      label: 'Grayscale', 
      icon: Contrast, 
      action: toggleGrayscale,
      active: accessibilityState.grayscale
    },
    { 
      id: 'highContrast', 
      label: 'High Contrast', 
      icon: Sun, 
      action: toggleHighContrast,
      active: accessibilityState.highContrast
    },
    { 
      id: 'negativeContrast', 
      label: 'Negative Contrast', 
      icon: Contrast, 
      action: toggleNegativeContrast,
      active: accessibilityState.negativeContrast
    },
    { 
      id: 'lightBg', 
      label: 'Light Background', 
      icon: Sun, 
      action: toggleLightBackground,
      active: accessibilityState.lightBackground
    },
    { 
      id: 'linksUnderline', 
      label: 'Links Underline', 
      icon: Link2, 
      action: toggleLinksUnderline,
      active: accessibilityState.linksUnderline
    },
    { 
      id: 'readableFont', 
      label: 'Readable Font', 
      icon: Type, 
      action: toggleReadableFont,
      active: accessibilityState.readableFont
    },
    { 
      id: 'reset', 
      label: 'Reset', 
      icon: RotateCcw, 
      action: resetAll,
      active: false
    },
  ];

  return (
    <>
      <div id="google_translate_hidden" style={{ display: 'none', height: 0, overflow: 'hidden' }}></div>
      
      {ReactDOM.createPortal(
        <div className="accessibility-portal-wrapper">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="accessibility-button"
            aria-label="Accessibility Tools"
          >
            <Accessibility size={24} />
          </button>

          {isOpen && (
            <>
              <div className="accessibility-backdrop" onClick={() => { setIsOpen(false); setShowLanguages(false); }}></div>
              <div className="accessibility-panel">
                {!showLanguages ? (
                  <>
                    <div className="accessibility-header">
                      <div className="accessibility-header-content">
                        <Accessibility size={18} />
                        <span>Accessibility Tools</span>
                      </div>
                      <button 
                        className="accessibility-close-btn"
                        onClick={() => setIsOpen(false)}
                        aria-label="Close"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="accessibility-list">
                      {accessibilityTools.map((tool) => {
                        const IconComponent = tool.icon;
                        return (
                          <button
                            key={tool.id}
                            onClick={tool.action}
                            className={`accessibility-tool-btn ${tool.active ? 'active' : ''}`}
                          >
                            <div className="accessibility-tool-left">
                              <IconComponent size={18} />
                              <span>{tool.label}</span>
                            </div>
                            {tool.hasSubmenu && <ChevronRight size={16} />}
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="accessibility-header">
                      <button 
                        className="accessibility-back-btn"
                        onClick={() => setShowLanguages(false)}
                        aria-label="Back"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <div className="accessibility-header-content">
                        <Globe size={18} />
                        <span>Translate</span>
                      </div>
                      <button 
                        className="accessibility-close-btn"
                        onClick={() => { setIsOpen(false); setShowLanguages(false); }}
                        aria-label="Close"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="accessibility-current">
                      Current: <strong>{getCurrentLanguageName()}</strong>
                    </div>
                    <div className="accessibility-lang-list">
                      {languages.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => changeLanguage(lang.code)}
                          className={`accessibility-lang-btn ${currentLang === lang.code ? 'active' : ''}`}
                        >
                          {lang.name}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          <style>{`
            .accessibility-portal-wrapper {
              position: fixed;
              left: 20px;
              top: 50%;
              transform: translateY(-50%);
              z-index: 2147483647;
              font-family: 'Poppins', sans-serif;
              pointer-events: none;
            }

            .accessibility-backdrop {
              position: fixed;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              z-index: 2147483645;
              pointer-events: auto;
            }

            .accessibility-button {
              width: 56px;
              height: 56px;
              border-radius: 50%;
              background: linear-gradient(135deg, #b91c1c 0%, #991b1b 100%);
              border: none;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              box-shadow: 0 4px 15px rgba(185, 28, 28, 0.4);
              transition: transform 0.3s ease, box-shadow 0.3s ease;
              position: relative;
              z-index: 2147483647;
              pointer-events: auto;
            }

            .accessibility-button:hover {
              transform: scale(1.1);
              box-shadow: 0 6px 20px rgba(185, 28, 28, 0.5);
            }

            .accessibility-panel {
              position: fixed;
              top: 50%;
              left: 90px;
              transform: translateY(-50%);
              background: #fdf8f3;
              border-radius: 12px;
              min-width: 260px;
              max-height: 480px;
              box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
              border: 1px solid #e5d5c5;
              animation: slideIn 0.2s ease;
              z-index: 2147483646;
              overflow: hidden;
              pointer-events: auto;
            }

            @keyframes slideIn {
              from { opacity: 0; left: 80px; }
              to { opacity: 1; left: 90px; }
            }

            .accessibility-header {
              display: flex;
              align-items: center;
              justify-content: space-between;
              padding: 16px;
              background: #b91c1c;
              color: white;
            }

            .accessibility-header-content {
              display: flex;
              align-items: center;
              gap: 8px;
              font-weight: 600;
              font-size: 15px;
            }

            .accessibility-back-btn,
            .accessibility-close-btn {
              background: transparent;
              border: none;
              color: white;
              cursor: pointer;
              padding: 4px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 4px;
              transition: background 0.2s;
            }

            .accessibility-back-btn:hover,
            .accessibility-close-btn:hover {
              background: rgba(255, 255, 255, 0.2);
            }

            .accessibility-list {
              padding: 8px;
              max-height: 380px;
              overflow-y: auto;
            }

            .accessibility-list::-webkit-scrollbar {
              width: 6px;
            }

            .accessibility-list::-webkit-scrollbar-track {
              background: #f5ebe0;
              border-radius: 3px;
            }

            .accessibility-list::-webkit-scrollbar-thumb {
              background: #b91c1c;
              border-radius: 3px;
            }

            .accessibility-tool-btn {
              width: 100%;
              padding: 12px 14px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              background: transparent;
              border: none;
              color: #1a1a1a;
              font-size: 14px;
              cursor: pointer;
              border-radius: 8px;
              transition: all 0.2s ease;
              margin-bottom: 2px;
            }

            .accessibility-tool-left {
              display: flex;
              align-items: center;
              gap: 12px;
            }

            .accessibility-tool-btn:hover {
              background: #f5ebe0;
            }

            .accessibility-tool-btn.active {
              background: rgba(185, 28, 28, 0.1);
              color: #b91c1c;
              font-weight: 500;
            }

            .accessibility-tool-btn.active .accessibility-tool-left svg {
              color: #b91c1c;
            }

            .accessibility-current {
              color: #666;
              font-size: 13px;
              padding: 12px 16px;
              border-bottom: 1px solid #e5d5c5;
              background: #fef7f2;
            }

            .accessibility-current strong {
              color: #1a1a1a;
            }

            .accessibility-lang-list {
              max-height: 320px;
              overflow-y: auto;
              padding: 8px;
            }

            .accessibility-lang-list::-webkit-scrollbar {
              width: 6px;
            }

            .accessibility-lang-list::-webkit-scrollbar-track {
              background: #f5ebe0;
              border-radius: 3px;
            }

            .accessibility-lang-list::-webkit-scrollbar-thumb {
              background: #b91c1c;
              border-radius: 3px;
            }

            .accessibility-lang-btn {
              width: 100%;
              padding: 10px 12px;
              text-align: left;
              background: transparent;
              border: none;
              color: #1a1a1a;
              font-size: 14px;
              cursor: pointer;
              border-radius: 8px;
              transition: all 0.2s ease;
              margin-bottom: 2px;
            }

            .accessibility-lang-btn:hover {
              background: #f5ebe0;
            }

            .accessibility-lang-btn.active {
              background: rgba(185, 28, 28, 0.1);
              color: #b91c1c;
              font-weight: 500;
            }

            @media (max-width: 768px) {
              .accessibility-portal-wrapper {
                left: 15px;
              }
              .accessibility-button {
                width: 48px;
                height: 48px;
              }
              .accessibility-panel {
                left: 75px;
                min-width: 220px;
                max-height: 400px;
              }
              @keyframes slideIn {
                from { opacity: 0; left: 65px; }
                to { opacity: 1; left: 75px; }
              }
            }
          `}</style>
        </div>,
        document.body
      )}
    </>
  );
};

export default GoogleTranslate;
