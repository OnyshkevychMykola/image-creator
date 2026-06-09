import { GoogleGenAI, Modality } from '@google/genai';

const MODEL = 'gemini-2.5-flash-image';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');
  return new GoogleGenAI({ apiKey });
}

const BANNER_PROMPT_TEMPLATE = `Create a single marketing banner image. Do NOT generate multiple variations, versions, or alternatives. Output exactly one image.

IMAGE SPECIFICATIONS:
- Dimensions: 1280 × 900 pixels
- Aspect ratio: 1280:900 (16:11.25)
- Orientation: landscape / horizontal

INPUTS:
- Language: [LANGUAGE]
- Logo: [LOGO]
- Heading: [SINGLE HEADING]
- Short text (2–4 words in [LANGUAGE] that summarizes the heading): [LOCALIZED TEXT]

---

LAYOUT ZONES — strictly follow this spatial structure:

Divide the image into three vertical zones:
1. LEFT ZONE (x: 0–480px): Clean background. Logo top-left (padding 40px). Short localized text vertically centered (around y: 450px). No visual clutter.
2. CENTER ZONE (x: 480–700px): Soft gradient transition between left and right zones. No text. No large objects.
3. RIGHT ZONE (x: 700–1280px): Thematic visual element. Abstract background accents.

ELEMENT SEPARATION — MANDATORY:
- Every element must have clear visual separation. No overlapping between: logo and text, text and thematic element, thematic element and logo.
- Minimum 60px gap between any two visual elements.
- Text block must be fully visible and not occluded by any image, object, or background element.
- Logo must be fully visible and not occluded by any other element.
- Thematic element must be fully contained within the right zone (x > 640px) and must not bleed into the text area.
- Do not let any decorative background element overlap the text or logo.

---

VISUAL STYLE:

Analyze the provided logo and identify its artistic direction. Then apply that exact same style to every visual element in the image.

Style matching rules:
- 3D / glossy / metallic / futuristic / neon logo → thematic element must use the same 3D rendered visual language.
- Flat / minimalist / corporate / vector logo → thematic element must be clean, flat, or subtle 3D.
- Illustrated / cartoon / mascot-based logo → thematic element must follow the same illustrative direction.
- Luxury / premium logo → thematic element must maintain the same premium, elegant aesthetic.

Do NOT mix styles. Do NOT add photorealistic elements to flat logos. Do NOT add cartoon elements to corporate logos.

---

BACKGROUND:

- LEFT ZONE: Mostly solid or very softly lit, near-monochromatic. High contrast for text readability.
- RIGHT ZONE: Subtle abstract elements allowed (soft gradients, thin lines, geometric shapes, circles, blurred forms). These must stay behind the thematic element and never interfere with text or logo areas.
- Consistent background across the full width. No hard horizontal splits.
- Do not use textures, noise, or patterns on the left side.

---

TEXT:

- Display the [LOCALIZED TEXT] value on the left-center area.
- Font: modern, sans-serif, matches logo brand identity.
- Color: high contrast against the background. White or brand accent color.
- Size: prominent but not dominant. Approximately 48–64px.
- Do NOT add any other text, labels, watermarks, or captions.
- Do NOT display the full heading as text.

---

THEMATIC ELEMENT:

- Position: right zone only (x > 640px, centered vertically around y: 450px).
- Must directly represent the topic of the heading.
- Style must match the logo's visual language (see Style Matching Rules above).
- Must look like part of the same branded design system, not a stock photo or unrelated clip art.
- Must not repeat any symbol, icon, or object already prominent in the logo.
- If the logo contains a flag, do not use that flag in the thematic element or background.

---

QUALITY REQUIREMENTS:

- Ultra-sharp, professional marketing banner quality.
- Clean edges on all elements.
- High readability of text at full size.
- No watermarks, no random extra text, no duplicate elements.
- No visual inconsistencies or clashing styles.
- Lighting must be consistent across all elements (one light source direction).
- No AI artifacts, no blurry edges, no distorted objects.

---

OUTPUT: One single image, 1280 × 900px, following all rules above exactly.`;

export async function generateLocalizedText(headline: string, language: string): Promise<string> {
  const client = getClient();
  const response = await client.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Summarize this headline in exactly 2–4 words in ${language}. Return only the summary text, nothing else.\nHeadline: ${headline}`,
  });
  return response.text?.trim() ?? headline.split(' ').slice(0, 3).join(' ');
}

export async function generateBanner(
  headline: string,
  language: string,
  localizedText: string,
  logoPngBase64: string
): Promise<string> {
  const client = getClient();

  const prompt = BANNER_PROMPT_TEMPLATE
    .replace('[LANGUAGE]', language)
    .replace('[LOGO]', 'the logo shown in the attached image above')
    .replace('[SINGLE HEADING]', headline)
    .replaceAll('[LOCALIZED TEXT]', localizedText);

  const response = await client.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { mimeType: 'image/png', data: logoPngBase64 } },
          { text: prompt },
        ],
      },
    ],
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find((p) => p.inlineData?.mimeType?.startsWith('image/'));

  if (!imagePart?.inlineData) {
    throw new Error('Gemini did not return an image for this headline');
  }

  const { mimeType, data } = imagePart.inlineData;
  return `data:${mimeType};base64,${data}`;
}
