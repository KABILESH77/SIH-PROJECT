/**
 * Mistral AI Service for Kolam Pattern Detection
 * Uses Mistral's vision model to identify kolam types and determine required input fields
 */

import { KolamFieldSchema } from '../types';

const MISTRAL_API_KEY = (import.meta as any).env.VITE_MISTRAL_API_KEY;
const MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';

/**
 * KolamInspector AI using Mistral Vision
 * Analyzes kolam images and returns type-specific field schema
 */
export const detectKolamFieldsWithMistral = async (
  imageBase64: string,
  mimeType: string
): Promise<KolamFieldSchema> => {
  try {
    // Mistral expects base64 without the data URL prefix
    const cleanBase64 = imageBase64.split(',')[1] || imageBase64;

    const response = await fetch(MISTRAL_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MISTRAL_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'pixtral-12b-2409', // Mistral's vision model
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: `data:${mimeType};base64,${cleanBase64}`
              },
              {
                type: 'text',
                text: `You are KolamInspector AI, a specialized system for analyzing traditional Indian Kolam patterns.

Your job is to analyze the uploaded kolam image, identify the exact kolam type, and decide which input fields the UI must display for customizing the final output.

IMPORTANT RULES:
- Output JSON only.
- No explanation text.
- No extra comments.
- Do not store or remember the image after analysis.

# STEP 1 — DETECT KOLAM TYPE
Analyze the uploaded image and classify it as exactly ONE of these:

- Sikku
- Muggu
- Mandala
- Aipan
- Aripan
- Alpona
- Chowkpurana
- Hridaya
- Jothi

# STEP 2 — RETURN DYNAMIC INPUT FIELDS
Based on the detected kolam type, return only the specific input fields needed.

Use these rules:

### For Sikku Kolam:
Required:
- dot_count (number, recommended: 9-25)
- grid_pattern (string, allowed: "square", "diamond")
- twist_depth (number, recommended: 1-12, loops count)
- symmetry (string, allowed: "4-way", "8-way")
- path_style (string, allowed: "continuous", "broken")

### For Muggu:
Required:
- dot_count (number, recommended: 9-49)
- row_count (number, recommended: 3-9)
- column_count (number, recommended: 3-9)
- stroke_weight (number, recommended: 1-5)
- curve_smoothness (number, recommended: 0-100)

### For Mandala:
Required:
- radial_symmetry_count (number, recommended: 4-12)
- number_of_layers (number, recommended: 2-8)
- number_of_petals (number, recommended: 4-16)
- ring_density (number, recommended: 0-100)
- center_shape (string, allowed: "circle", "lotus", "none")

### For Hridaya:
Required:
- heart_symmetry_axis (string, allowed: "vertical", "horizontal")
- outer_border (boolean)
- inner_curve_depth (number, recommended: 0-100)

### For Aipan / Aripan / Alpona:
Required:
- base_shape (string, allowed: "square", "circle")
- border_style (string, allowed: "thick", "thin", "double")
- motif_repetition (number, recommended: 1-8)
- corner_symbols (string, allowed: "diya", "lotus", "none")

### For Jothi:
Required:
- flame_count (number, recommended: 3-12)
- curve_sharpness (number, recommended: 0-100)
- line_thickness (number, recommended: 1-5)

### For Chowkpurana:
Required:
- square_grid_size (number, recommended: 3-9)
- central_motif_type (string, allowed: "circle", "square", "lotus", "star")
- border_repetition_count (number, recommended: 1-4)

# STEP 3 — ADD UNIVERSAL INPUT FIELD
For ALL kolam types, ALWAYS include this additional field in the universal section:

center_symbol:
- Allowed values: ["none", "swastik", "om", "rama_feet"]
- Type: string

# STEP 4 — OPTIONAL FIELDS (only if present in the image)
Include only if they exist:
- scallop_edges (boolean)
- inner_radius (number, 10-100)
- outer_radius (number, 50-200)
- stroke_smoothing (number, 0-100)

# STEP 5 — OUTPUT FORMAT
Return strictly in this JSON schema:

{
  "kolamType": "<detected_type>",
  "fields": {
    "required": [
      {
        "name": "",
        "type": "number/string/boolean",
        "allowedValues": [],
        "recommendedRange": ""
      }
    ],
    "optional": [
      {
        "name": "",
        "type": "",
        "allowedValues": [],
        "recommendedRange": ""
      }
    ],
    "universal": {
      "center_symbol": {
         "type": "string",
         "allowedValues": ["none","swastik","om","rama_feet"]
      }
    }
  }
}

Do NOT add any text outside the JSON structure.`
              }
            ]
          }
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Mistral API error: ${response.status} - ${error}`);
    }

    const result = await response.json();
    
    if (!result.choices || result.choices.length === 0) {
      throw new Error('No response from Mistral API');
    }

    const content = result.choices[0].message.content;
    const fieldSchema: KolamFieldSchema = JSON.parse(content);
    
    console.log('✨ Mistral detected kolam type:', fieldSchema.kolamType);
    
    return fieldSchema;

  } catch (error) {
    console.error('Error in Mistral KolamInspector:', error);
    throw error;
  }
};

/**
 * Check if Mistral API is configured
 */
export const isMistralConfigured = (): boolean => {
  return !!MISTRAL_API_KEY && MISTRAL_API_KEY !== 'your_mistral_api_key_here';
};
