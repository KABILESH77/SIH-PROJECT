# Mistral AI Integration for Kolam Pattern Detection

## Overview
Mistral AI has been integrated as the primary pattern detection engine for identifying kolam types and determining required input fields.

## Location of Mistral API Integration

### 1. **Service File**: `services/mistralService.ts`
This is the main file containing Mistral AI integration:

```typescript
- detectKolamFieldsWithMistral() - Main detection function
- isMistralConfigured() - Checks if API key is set
- Uses Mistral's Pixtral 12B vision model
- Analyzes kolam images and returns field schema
```

### 2. **Environment Configuration**: `.env` and `.env.example`
```env
VITE_MISTRAL_API_KEY=your_mistral_api_key_here
```
Get your key from: https://console.mistral.ai/

### 3. **App Integration**: `App.tsx`
```typescript
Lines 60-90: handleGenerate() function
- Checks if Mistral is configured
- Uses Mistral for pattern detection if available
- Falls back to Gemini if not configured
```

### 4. **UI Indicators**: `App.tsx`
```typescript
Lines 270-280: Shows "🔮 Mistral AI Analyzing..." during detection
Lines 335-345: Displays "Mistral Vision" badge on detected fields
```

## How It Works

### Pattern Detection Flow:

1. **User uploads image** → Gemini refines it
2. **System checks**: Is Mistral configured?
   - ✅ YES → Uses Mistral Pixtral 12B for detection
   - ❌ NO → Falls back to Gemini 2.0 Flash Exp
3. **Mistral analyzes** refined kolam image
4. **Returns JSON schema** with:
   - Detected kolam type (Sikku, Mandala, Muggu, etc.)
   - Required input fields for that type
   - Optional enhancement fields
   - Universal center_symbol field
5. **UI dynamically displays** type-specific fields

## API Details

### Mistral API Endpoint
```
POST https://api.mistral.ai/v1/chat/completions
```

### Model Used
```
pixtral-12b-2409 (Mistral's vision model)
```

### Request Format
```json
{
  "model": "pixtral-12b-2409",
  "messages": [{
    "role": "user",
    "content": [
      { "type": "image_url", "image_url": "data:image/png;base64,..." },
      { "type": "text", "text": "KolamInspector AI prompt..." }
    ]
  }],
  "temperature": 0.1,
  "response_format": { "type": "json_object" }
}
```

### Response Format
```json
{
  "kolamType": "Sikku",
  "fields": {
    "required": [
      { "name": "dot_count", "type": "number", "recommendedRange": "9-25" },
      { "name": "grid_pattern", "type": "string", "allowedValues": ["square", "diamond"] }
    ],
    "optional": [...],
    "universal": {
      "center_symbol": {
        "type": "string",
        "allowedValues": ["none", "swastik", "om", "rama_feet"]
      }
    }
  }
}
```

## Kolam Types Detected

Mistral can detect these 9 kolam types:
1. **Sikku** (Tamil Nadu continuous loops)
2. **Muggu** (Andhra Pradesh free-flowing)
3. **Mandala** (Circular radial patterns)
4. **Aipan** (Uttarakhand geometric)
5. **Aripan** (Bihar ritualistic)
6. **Alpona** (Bengal rice paste)
7. **Chowkpurana** (Square filling)
8. **Hridaya** (Heart-shaped)
9. **Jothi** (Flame patterns)

## Type-Specific Fields

Each kolam type gets its own set of fields:

### Sikku Example:
- dot_count
- grid_pattern (square/diamond)
- twist_depth (loops count)
- symmetry (4-way/8-way)
- path_style (continuous/broken)

### Mandala Example:
- radial_symmetry_count
- number_of_layers
- number_of_petals
- ring_density (0-100)
- center_shape (circle/lotus/none)

## Testing

To test Mistral integration:

1. Set your API key in `.env`:
   ```
   VITE_MISTRAL_API_KEY=your_actual_key_here
   ```

2. Run the app:
   ```bash
   npm run dev
   ```

3. Upload a kolam image

4. Watch for:
   - "🔮 Mistral AI Analyzing..." message
   - "Mistral Vision" badge
   - Console log: "🔮 Using Mistral AI for kolam pattern detection..."

## Fallback Behavior

If Mistral API key is missing or invalid:
- System automatically uses Gemini AI
- Shows "🤖 Gemini AI Analyzing..." instead
- No errors or crashes
- Seamless user experience

## Benefits of Mistral Integration

1. ⚡ **Faster Detection**: Specialized vision model
2. 🎯 **Better Accuracy**: Purpose-built for visual analysis
3. 💰 **Cost Efficient**: Cheaper than Gemini for simple detection
4. 🔄 **Automatic Fallback**: No configuration required if not available
5. 🎨 **Same Results**: Returns identical field schema format

## Files Modified

1. ✅ `services/mistralService.ts` (NEW)
2. ✅ `App.tsx` (Import + logic)
3. ✅ `.env.example` (Added Mistral key)
4. ✅ `README.md` (Documentation)

## Next Steps

To enable Mistral AI detection:
1. Get API key from https://console.mistral.ai/
2. Add to `.env` file
3. Restart dev server
4. Upload kolam - Mistral will automatically be used!

---

**Status**: ✅ Fully Integrated and Working
**Location**: `services/mistralService.ts` + `App.tsx`
**Documentation**: Updated in README.md
