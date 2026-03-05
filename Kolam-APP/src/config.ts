// API Configuration for Kolam-APP
// Automatically detects environment and sets appropriate API URL

/**
 * Get the API base URL based on environment
 */
const getApiBaseUrl = (): string => {
  // Check for environment variable first (set in deployment platform)
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Production deployment - use your HuggingFace backend URL
  if (import.meta.env.PROD) {
    return 'https://nareshlab-kolam-backend.hf.space';
  }
  
  // Local development
  return 'http://localhost:5001';
};

export const API_BASE_URL = getApiBaseUrl();

// HuggingFace token for private Space authentication
const HF_TOKEN = import.meta.env.VITE_HF_TOKEN || '';

// Export HF token for SSE endpoints that need query param auth
export const getHfToken = (): string => HF_TOKEN;

/**
 * Get authorization header for HuggingFace private Space
 * Use this when you need just the auth header (e.g., for FormData requests)
 */
export const getAuthHeader = (): Record<string, string> => {
  if (HF_TOKEN) {
    return { 'Authorization': `Bearer ${HF_TOKEN}` };
  }
  return {};
};

/**
 * Get authorization headers for HuggingFace private Space (includes Content-Type)
 */
export const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  // Add HuggingFace token if available (for private Spaces)
  if (HF_TOKEN) {
    headers['Authorization'] = `Bearer ${HF_TOKEN}`;
  }
  
  return headers;
};

/**
 * Authenticated fetch wrapper for API calls to HuggingFace private Space
 */
export const apiFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
  const headers = {
    ...getAuthHeader(),
    ...options.headers,
  };
  
  return fetch(url, {
    ...options,
    headers,
  });
};

/**
 * SSE Event callback types
 */
export interface SSECallbacks {
  onMessage: (data: unknown) => void;
  onError: (error: Error) => void;
  onComplete?: () => void;
}

/**
 * Authenticated SSE (Server-Sent Events) using fetch with ReadableStream
 * This is needed because native EventSource doesn't support Authorization headers
 * which are required for private HuggingFace Spaces
 */
export const createAuthenticatedSSE = (
  url: string,
  callbacks: SSECallbacks
): { abort: () => void } => {
  const controller = new AbortController();
  
  const fetchSSE = async () => {
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          ...getAuthHeader(),
          'Accept': 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          callbacks.onComplete?.();
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        
        // Process complete SSE messages (separated by double newlines)
        const messages = buffer.split('\n\n');
        buffer = messages.pop() || ''; // Keep incomplete message in buffer

        for (const message of messages) {
          if (message.trim()) {
            // Parse SSE format: "data: {...}"
            const lines = message.split('\n');
            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const jsonData = JSON.parse(line.slice(6));
                  callbacks.onMessage(jsonData);
                } catch (e) {
                  console.warn('Failed to parse SSE data:', line);
                }
              }
            }
          }
        }
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        callbacks.onError(error as Error);
      }
    }
  };

  fetchSSE();

  return {
    abort: () => controller.abort(),
  };
};

// API Endpoints organized by feature
export const API_ENDPOINTS = {
  // Health Check
  HEALTH: `${API_BASE_URL}/api/health`,
  
  // Aipan Generator
  AIPAN: {
    GENERATE: `${API_BASE_URL}/generate`,
    STREAM: `${API_BASE_URL}/generate-stream`,
    PRESETS: `${API_BASE_URL}/presets`,
  },
  
  // Hridaya Kolam
  HRIDAYA: {
    GENERATE: `${API_BASE_URL}/hridaya/generate_kolam`,
  },
  
  // Chowkpurana Rangoli
  CHOWKPURANA: {
    STREAM: `${API_BASE_URL}/chowkpurana/generate_stream`,
    PRESETS: `${API_BASE_URL}/chowkpurana/presets`,
  },
  
  // Kolam Trace
  TRACE: {
    PROCESS: `${API_BASE_URL}/trace/process`,
    HEALTH: `${API_BASE_URL}/trace/health`,
  },
  
  // Alpona Generator
  ALPONA: {
    GENERATE: `${API_BASE_URL}/api/alpona/generate`,
    STEP: `${API_BASE_URL}/api/alpona/generate-step`,
    DOWNLOAD: `${API_BASE_URL}/api/alpona/download`,
    PATTERNS: `${API_BASE_URL}/api/alpona/patterns`,
    HEALTH: `${API_BASE_URL}/api/alpona/health`,
  },
  
  // Aripan-Gen Kolam Animator
  ARIPAN: {
    GENERATE_FRAME: `${API_BASE_URL}/api/aripan/generate_frame`,
    PRESETS: `${API_BASE_URL}/api/aripan/presets`,
    HEALTH: `${API_BASE_URL}/api/aripan/health`,
  },
  
  // Jothi Kolam
  JOTHI: {
    GENERATE: `${API_BASE_URL}/jothi/api/generate`,
    STYLES: `${API_BASE_URL}/jothi/api/styles`,
    HEALTH: `${API_BASE_URL}/jothi/api/health`,
  },
  
  // Kolam Chatbot
  CHATBOT: {
    PREDICT: `${API_BASE_URL}/api/chatbot/predict`,
    CHAT: `${API_BASE_URL}/api/chatbot/chat`,
    CLASSES: `${API_BASE_URL}/api/chatbot/classes`,
    HEALTH: `${API_BASE_URL}/api/chatbot/health`,
  },
  
  // Scan & Infer (Regional Classifier)
  SCAN: {
    PREDICT: `${API_BASE_URL}/api/predict`,
    COMBINED: `${API_BASE_URL}/api/combined`,
    CHECK_KOLAM: `${API_BASE_URL}/api/check-kolam`,
    MODEL_INFO: `${API_BASE_URL}/api/model-info`,
    KOLAM_DETAILS: `${API_BASE_URL}/api/kolam-details`,
  },
};

// Helper function to check if backend is available
export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    const response = await apiFetch(API_ENDPOINTS.HEALTH, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};

export default API_ENDPOINTS;
