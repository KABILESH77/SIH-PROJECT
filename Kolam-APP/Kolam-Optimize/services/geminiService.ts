import { GoogleGenerativeAI } from "@google/generative-ai";
import { MathematicalConstraints, KolamAnalysisResult, DetectedKolamParameters, KolamFieldSchema } from "../types";

// API Key hardcoded as requested
const genAI = new GoogleGenerativeAI('AIzaSyDBahkO51U0W2Km7sgJPwmY0t_1S4yR8V0');

const getModel = (model: string) => genAI.getGenerativeModel({ model });

/**
 * Sends a rough image to Gemini and requests a refined version.
 * Uses gemini-2.5-flash-image for image-to-image/image generation tasks.
 */
export const refineKolamImage = async (base64Data: string, mimeType: string): Promise<string> => {
  try {
    // Remove the data URL prefix if present (e.g., "data:image/png;base64,")
    const cleanBase64 = base64Data.split(',')[1] || base64Data;

    const model = getModel('gemini-2.5-flash-image');
    const response = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType,
              },
            },
          ],
        },
        {
          role: 'user',
          parts: [
            {
              text: `
              Role: You are a precision vector art engine specializing in Kolam and Rangoli restoration.
              
              Task:
              Take the provided hand-drawn sketch and "vectorize" it into a mathematically perfect design.
              
              STRICT EXECUTION GUIDELINES:
              1. **Fidelity**: Trace the EXACT topology of the input. Do not invent new patterns. Do not simplify complex knots. If the user drew a specific loop, keep that loop.
              2. **Geometry Repair**: 
                 - Convert wobble/jittery lines into smooth, continuous Bézier curves.
                 - Make distinct corners sharp and distinct curves fluid.
                 - Ensure all lines connect perfectly; close any gaps in the hand-drawn sketch.
              3. **Symmetry Enforcement**: 
                 - Kolams are almost always symmetrical (radial or reflectional). 
                 - Detect the intended symmetry axis.
                 - If one side is messy/incomplete, replicate the cleaner side to enforce perfect symmetry.
              4. **Visual Style**: 
                 - Output a High-Contrast technical drawing.
                 - CRISP BLACK LINES on a PURE WHITE BACKGROUND.
                 - Uniform line thickness throughout.
                 - No shading, no sketch marks, no grid dots (unless they are part of the main design).
              
              Goal: A professional, print-ready version of the user's rough idea.
            `,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2, // Low temperature to reduce hallucinations and enforce strict adherence to the input
      }
    });

    // Extract image from response
    if (response.response?.candidates && response.response.candidates.length > 0) {
      const parts = response.response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Error generating refined kolam:", error);
    throw error;
  }
};

/**
 * Reconstructs a refined Kolam image based on mathematical constraints.
 * Uses gemini-2.5-flash-image to generate a NEW Kolam that satisfies all constraints
 * while maintaining the visual spirit of the input design.
 */
export const reconstructKolamWithConstraints = async (
  refinedImageBase64: string,
  mimeType: string,
  constraints: MathematicalConstraints
): Promise<string> => {
  try {
    const cleanBase64 = refinedImageBase64.split(',')[1] || refinedImageBase64;

    const symmetryDescription = {
      'radial': 'radial symmetry around the center',
      'mirror': 'mirror symmetry across vertical/horizontal axis',
      'reflection': 'reflection symmetry',
      'rotational-90': 'rotational symmetry with 90° repetition',
      'rotational-180': 'rotational symmetry with 180° repetition',
      'rotational-360': 'full 360° rotational symmetry',
      'fourfold': 'fourfold symmetry (4-way repetition)',
      'eightfold': 'eightfold symmetry (8-way repetition)',
      'custom': 'custom symmetry pattern'
    }[constraints.symmetryType];

    const model = getModel('gemini-2.5-flash-image');
    const response = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType,
              },
            },
          ],
        },
        {
          role: 'user',
          parts: [
            {
              text: `
              Role: You are a Kolam Reconstruction Engine.

              You will receive:
              1. A refined Kolam design image (already cleaned, smooth, symmetrical).
              2. User-given mathematical constraints:
                 - dot_count: ${constraints.dotCount} (total number of dots required)
                 - grid_size: ${constraints.gridSize} (the dot grid arrangement)
                 - symmetry_type: ${constraints.symmetryType} (${symmetryDescription})
                 - petal_count: ${constraints.petalCount} (number of loops/petals in the structure)

              Your job is to generate a NEW Kolam image that satisfies ALL given mathematical constraints while maintaining the visual spirit and topology of the input refined design.

              ### STRICT RULES:

              1. **Preserve Topology**
                 - The core flow and connectivity of the original refined Kolam must remain recognizable.
                 - Do NOT invent foreign elements unrelated to the structure.

              2. **Dot Placement**
                 - Create a precise dot grid based on the grid_size: ${constraints.gridSize}.
                 - The total number of dots must EXACTLY equal ${constraints.dotCount}.
                 - Dots must be evenly spaced and perfectly aligned.
                 - Render dots as small, crisp black circles.

              3. **Curve Reconstruction**
                 - Redraw all lines as smooth Bézier curves.
                 - Remove any residual wobble.
                 - Maintain stroke width uniformity.

              4. **Symmetry Enforcement**
                 Apply ${symmetryDescription}:
                 - Mirror → reflect across vertical/horizontal axis.
                 - Radial → spin copies around center.
                 - Rotational → apply exact degree repetition.
                 - Fourfold/Eightfold → generate mathematically accurate repetition.

              5. **Petal / Loop Generation**
                 - Integrate EXACTLY ${constraints.petalCount} petals/loops into the Kolam.
                 - Petals must be evenly spaced around the design.
                 - Maintain continuous-flow Kolam logic (no broken paths).

              6. **Visual Style**
                 - High-contrast black ink on pure white background.
                 - Output must be print-ready.
                 - Do NOT crop patterns.
                 - Center the design precisely.
                 - NO color, NO shadows, NO stylization.

              7. **Output Requirements**
                 - Return a SINGLE image in PNG format.
                 - Image must include:
                   * The newly constructed dot grid (${constraints.gridSize} with ${constraints.dotCount} dots)
                   * The reshaped continuous Kolam path
                   * Symmetry applied (${constraints.symmetryType})
                   * Corrected curves
                   * Adjusted petal count (${constraints.petalCount} petals)

              ### Your Output Should Look Like:
              - A mathematically perfect Kolam derived from the refined input image
              - A clean geometric blueprint representation
              - Crisp black lines, precise dots
              - Symmetry, grid, dot count, and petals exactly matching user input

              DO NOT add color.
              DO NOT add shadows.
              DO NOT stylize.
              Just produce a pure, technical, mathematically-correct Kolam.
            `,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1, // Very low temperature for mathematical precision
      }
    });

    // Extract image from response
    if (response.response?.candidates && response.response.candidates.length > 0) {
      const parts = response.response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data found in reconstruction response");

  } catch (error) {
    console.error("Error reconstructing kolam with constraints:", error);
    throw error;
  }
};

/**
 * PHASE 1: Analyzes a refined Kolam image to extract geometric parameters.
 * Uses Gemini 2.5 Flash to identify kolam type, structure, symmetry, and all geometric details.
 */
export const analyzeKolamImage = async (
  refinedImageBase64: string,
  mimeType: string
): Promise<KolamAnalysisResult> => {
  try {
    const cleanBase64 = refinedImageBase64.split(',')[1] || refinedImageBase64;

    const model = getModel('gemini-2.0-flash-exp');
    const response = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType,
              },
            },
          ],
        },
        {
          role: 'user',
          parts: [
            {
              text: `
              You are KolamPerfect AI — an expert system specialized in analyzing traditional Indian Kolam geometric patterns.

              # PHASE 1 — ANALYZE THE INPUT IMAGE

              Analyze this refined kolam image and extract the following geometric parameters:

              1. **Kolam Type** (choose exactly one):
                 - Aipan (Uttarakhand style, geometric with dots)
                 - Hridaya (Heart-shaped patterns)
                 - Jothi (Flame/light patterns, radial)
                 - Aripan (Bihar style, ritualistic)
                 - Chowkpurana (Square filling patterns)
                 - Muggu (Andhra Pradesh style, free-flowing)
                 - Sikku (Tamil Nadu, continuous loops)
                 - Mandala (Circular, radially symmetric)
                 - Alpona (Bengal style, rice paste patterns)

              2. **Structure & Symmetry**:
                 - radial_symmetry_count: If circular, how many radial axes? (e.g., 4, 6, 8, 12)
                 - bilateral_symmetry: true/false (mirror symmetry)
                 - rotational_symmetry_degrees: 15/30/45/60/90/180 degrees

              3. **Dot Grid Details**:
                 - dot_count_total: Total number of dots visible
                 - dots_per_arm: If radial, dots per radial arm
                 - grid_type: square / triangular / hexagonal / circular / fibonacci
                 - grid_rows: Number of rows (if rectangular grid)
                 - grid_columns: Number of columns (if rectangular grid)

              4. **Petal & Layer Details**:
                 - number_of_petals: Count distinct petals/loops
                 - number_of_layers: Concentric layers from center
                 - scallop_edges_present: true/false (curved petal edges)

              5. **Line Behavior**:
                 - line_style: straight / bezier / interlaced / looped / maurer / rose / epicycloid
                 - smoothness_level: 0-100 (how smooth the curves are)
                 - closure: "open" / "perfectly closed loops"

              6. **Decorative Elements** (if present):
                 - central_symbol: om / hexagram / diya / none
                 - outer_border: true/false
                 - zigzag_border: true/false

              **CRITICAL**: Return ONLY valid JSON. No markdown, no code blocks, no explanations.

              Return this exact JSON structure:
              {
                "kolamType": "...",
                "detectedInputs": {
                  "radial_symmetry_count": number or null,
                  "bilateral_symmetry": boolean,
                  "rotational_symmetry_degrees": number or null,
                  "dot_count_total": number or null,
                  "dots_per_arm": number or null,
                  "grid_type": "...",
                  "grid_rows": number or null,
                  "grid_columns": number or null,
                  "number_of_petals": number or null,
                  "number_of_layers": number or null,
                  "scallop_edges_present": boolean,
                  "line_style": "...",
                  "smoothness_level": number,
                  "closure": "...",
                  "central_symbol": "...",
                  "outer_border": boolean,
                  "zigzag_border": boolean
                }
              }
            `,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      }
    });

    // Extract JSON from response
    if (response.response?.candidates && response.response.candidates.length > 0) {
      const parts = response.response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.text) {
          const jsonText = part.text.trim();
          const analysisResult: KolamAnalysisResult = JSON.parse(jsonText);
          return analysisResult;
        }
      }
    }

    throw new Error("No analysis data found in response");

  } catch (error) {
    console.error("Error analyzing kolam image:", error);
    throw error;
  }
};

/**
 * PHASE 2 & 3: Intelligent Reconstruction with Dynamic Fields
 * Uses AI-detected field schema and user values to generate new kolam
 */
export const intelligentKolamReconstruction = async (
  refinedImageBase64: string,
  mimeType: string,
  fieldValues: Record<string, any>,
  detectedParams: Record<string, any>,
  kolamType: string
): Promise<string> => {
  try {
    const cleanBase64 = refinedImageBase64.split(',')[1] || refinedImageBase64;

    // Build dynamic parameter description from field values
    const parameterDescription = Object.entries(fieldValues)
      .filter(([_, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => `- ${key.replace(/_/g, ' ')}: ${value}`)
      .join('\n              ');

    const model = getModel('gemini-2.5-flash-image');
    const response = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType,
              },
            },
          ],
        },
        {
          role: 'user',
          parts: [
            {
              text: `
              You are KolamPerfect AI — a precision kolam reconstruction engine.

              # TASK: Generate a mathematically perfect ${kolamType} kolam

              **INPUT IMAGE**: A refined kolam sketch (provided above)

              **DETECTED KOLAM TYPE**: ${kolamType}

              **USER-SPECIFIED PARAMETERS** (APPLY THESE EXACTLY):
              ${parameterDescription || '(No specific parameters provided - use detected values)'}

              **DETECTED CHARACTERISTICS** (use as reference for unspecified parameters):
              ${Object.entries(detectedParams)
                .filter(([_, value]) => value !== undefined && value !== null)
                .map(([key, value]) => `- ${key}: ${value}`)
                .join('\n              ')}

              **YOUR TASK**:
              1. **Preserve Topology**: Maintain the EXACT structure and flow of the original kolam
              2. **Apply User Parameters**: Use the user-specified values EXACTLY as provided
              3. **Type-Specific Generation**: Follow traditional rules for ${kolamType} style kolam
              4. **Mathematical Precision**: Ensure perfect symmetry, smooth curves, and exact counts
              5. **Visual Quality**: High-contrast black on pure white, print-ready

              **TYPE-SPECIFIC RULES FOR ${kolamType}**:
              ${kolamType === 'Sikku' ? `
              - Create continuous loops around dots (Kambi sikku technique)
              - Maintain twist/loop patterns without breaking the path
              - Ensure the path never crosses itself unless intended
              - Use the specified grid_pattern (square/diamond) for dot arrangement
              ` : ''}
              ${kolamType === 'Mandala' ? `
              - Perfect radial symmetry around center point
              - Create concentric layers/rings as specified
              - Distribute petals evenly around the circle
              - Maintain ring density for consistent spacing
              ` : ''}
              ${kolamType === 'Muggu' ? `
              - Free-flowing curves connecting dots
              - Smooth stroke transitions
              - Ensure all dots are connected properly
              - Apply curve_smoothness value precisely
              ` : ''}
              ${kolamType === 'Hridaya' ? `
              - Heart-shaped base structure with symmetry
              - Apply inner_curve_depth for petal/curve definition
              - Maintain bilateral symmetry along heart axis
              - Include outer_border if specified
              ` : ''}
              ${kolamType === 'Jothi' ? `
              - Flame-like pointed patterns
              - Apply curve_sharpness for flame definition
              - Radial arrangement of flame elements
              - Consistent line_thickness throughout
              ` : ''}
              ${kolamType === 'Aripan' || kolamType === 'Aipan' || kolamType === 'Alpona' ? `
              - Use base_shape (square/circle) as foundation
              - Apply border_style (thick/thin/double) precisely
              - Repeat motif as specified by motif_repetition count
              - Add corner_symbols if specified (diya/lotus)
              ` : ''}
              ${kolamType === 'Chowkpurana' ? `
              - Square grid as base structure
              - Place central_motif_type in center
              - Apply border_repetition_count for outer pattern
              - Maintain square symmetry
              ` : ''}

              **CRITICAL REQUIREMENTS**:
              - Preserve the TOPOLOGY of the original kolam
              - Apply user parameters with EXACT precision (counts, sizes, styles)
              - Maintain traditional ${kolamType} aesthetics and rules
              - NO artistic additions or invented elements
              - Lines must be GAPLESS and perfectly smooth
              - High-contrast BLACK on PURE WHITE background
              - Print-quality PNG output, 1:1 aspect ratio
              - Perfect mathematical precision

              **CENTER SYMBOL** (if specified):
              ${fieldValues.center_symbol && fieldValues.center_symbol !== 'none' ? `
              - Place a ${fieldValues.center_symbol} symbol at the exact center of the kolam
              - Symbol should be ${fieldValues.center_symbol === 'swastik' ? 'a traditional swastik (卍) with four arms at right angles' :
                                    fieldValues.center_symbol === 'om' ? 'the sacred Om (ॐ) symbol in traditional Devanagari script' :
                                    fieldValues.center_symbol === 'rama_feet' ? 'a pair of sacred feet (Pada/Charana) symbols' : ''}
              - Symbol size should be proportional to the kolam (about 10-15% of total size)
              - Symbol must be clearly visible and well-integrated
              - Symbol should not interfere with the main kolam pattern
              ` : '- No center symbol required'}

              **VISUAL STYLE**:
              - Pure black lines (#000000) on pure white background (#FFFFFF)
              - No gradients, no shadows, no colors
              - Uniform line thickness unless specified otherwise
              - Clean, crisp edges suitable for printing
              - Centered composition with proper margins

              DO NOT store this image. DO NOT retain memory. Process only for this request.
            `,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.05,
      }
    });

    // Extract image from response
    if (response.response?.candidates && response.response.candidates.length > 0) {
      const parts = response.response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data found in intelligent reconstruction response");

  } catch (error) {
    console.error("Error in intelligent kolam reconstruction:", error);
    throw error;
  }
};

/**
 * KolamInspector AI (Field Selector)
 * Analyzes the uploaded kolam image, identifies the exact kolam type,
 * and decides which input fields the UI must display for customizing the final output.
 * Includes support for adding a symbol in the center of the kolam.
 */
export const selectKolamFields = async (
  imageBase64: string,
  mimeType: string
): Promise<KolamFieldSchema> => {
  try {
    const cleanBase64 = imageBase64.split(',')[1] || imageBase64;

    const model = getModel('gemini-2.0-flash-exp');
    const response = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType,
              },
            },
          ],
        },
        {
          role: 'user',
          parts: [
            {
              text: `You are KolamInspector AI, running inside a Python backend.
Your job is to analyze the uploaded kolam image, identify the exact kolam type,
and decide which input fields the UI must display for customizing the final output.
You must also include support for adding a symbol in the center of the kolam.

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
- dot_count
- grid_pattern ("square", "diamond")
- twist_depth (loops count)
- symmetry ("4-way", "8-way")
- path_style ("continuous", "broken")

### For Muggu:
Required:
- dot_count
- row_count
- column_count
- stroke_weight
- curve_smoothness (0–100)

### For Mandala:
Required:
- radial_symmetry_count
- number_of_layers
- number_of_petals
- ring_density (0–100)
- center_shape ("circle", "lotus", "none")

### For Hridaya:
Required:
- heart_symmetry_axis
- outer_border (true/false)
- inner_curve_depth (0–100)

### For Aipan / Aripan / Alpona:
Required:
- base_shape ("square", "circle")
- border_style ("thick", "thin", "double")
- motif_repetition
- corner_symbols ("diya", "lotus", "none")

### For Jothi:
Required:
- flame_count
- curve_sharpness
- line_thickness

### For Chowkpurana:
Required:
- square_grid_size
- central_motif_type
- border_repetition_count

# STEP 3 — ADD UNIVERSAL INPUT FIELD
For ALL kolam types, ALWAYS include this additional field:

center_symbol:
- Allowed values: ["none", "swastik", "om", "rama_feet"]
- Type: string

# STEP 4 — OPTIONAL FIELDS (only if present in the image)
Include only if they exist:
- scallop_edges
- inner_radius
- outer_radius
- stroke_smoothing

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

Do NOT describe anything. Do NOT add text outside JSON.`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      }
    });

    // Extract JSON response
    if (response.response?.candidates && response.response.candidates.length > 0) {
      const parts = response.response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.text) {
          const fieldSchema: KolamFieldSchema = JSON.parse(part.text);
          return fieldSchema;
        }
      }
    }

    throw new Error("No field schema found in response");

  } catch (error) {
    console.error("Error in KolamInspector AI:", error);
    throw error;
  }
};