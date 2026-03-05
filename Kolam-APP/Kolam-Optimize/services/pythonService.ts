/**
 * Python Backend Service Integration
 * Provides hybrid approach: Python for geometric processing, Gemini AI for image generation
 */

import { KolamAnalysisResult, MathematicalConstraints } from '../types';

// Use the main backend API URL - will be set from parent app's config
const getPythonApiUrl = () => {
  // Check if we're running in the integrated app (has API_BASE_URL)
  if (typeof window !== 'undefined' && (window as any).API_BASE_URL) {
    return (window as any).API_BASE_URL.replace('/api', '') + '/api/recreator';
  }
  // Fallback to environment variable or default
  return (import.meta as any).env.VITE_PYTHON_API_URL || 'http://localhost:5001/api/recreator';
};

/**
 * Analyze kolam using Python backend (computer vision approach)
 * This provides fast, local geometric analysis without AI API calls
 */
export const analyzePythonKolam = async (
  imageBase64: string
): Promise<KolamAnalysisResult> => {
  try {
    const apiUrl = getPythonApiUrl();
    const response = await fetch(`${apiUrl}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image: imageBase64 }),
    });

    if (!response.ok) {
      throw new Error(`Python API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result as KolamAnalysisResult;
  } catch (error) {
    console.error('Python analysis failed:', error);
    throw error;
  }
};

/**
 * Generate kolam using Python backend (pure algorithmic generation)
 * This is fast and deterministic but less creative than AI
 */
export const generatePythonKolam = async (
  constraints: MathematicalConstraints,
  kolamType: string,
  detectedParams?: any
): Promise<string> => {
  try {
    const apiUrl = getPythonApiUrl();
    const response = await fetch(`${apiUrl}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        constraints,
        kolamType,
        detectedParams,
      }),
    });

    if (!response.ok) {
      throw new Error(`Python API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result.image;
  } catch (error) {
    console.error('Python generation failed:', error);
    throw error;
  }
};

/**
 * Full reconstruction using Python backend
 * Combines analysis and generation in one call
 */
export const reconstructPythonKolam = async (
  imageBase64: string,
  constraints: MathematicalConstraints
): Promise<{ analysis: KolamAnalysisResult; generatedImage: string }> => {
  try {
    const apiUrl = getPythonApiUrl();
    const response = await fetch(`${apiUrl}/reconstruct`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: imageBase64,
        constraints,
      }),
    });

    if (!response.ok) {
      throw new Error(`Python API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Python reconstruction failed:', error);
    throw error;
  }
};

/**
 * Check if Python backend is available
 */
export const checkPythonBackend = async (): Promise<boolean> => {
  try {
    const apiUrl = getPythonApiUrl();
    const response = await fetch(`${apiUrl}/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    return false;
  }
};
