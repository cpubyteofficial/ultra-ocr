# UltraOCR (`ocr-library.js`)

Repository: [github.com/cpubyteofficial/ultra-ocr](https://github.com/cpubyteofficial/ultra-ocr)

Live Demo (GitHub Pages): [cpubyteofficial.github.io/ultra-ocr](https://www.google.com/search?q=https%3A%2F%2Fcpubyteofficial.github.io%2Fultra-ocr%2F)

A standalone, zero-build JavaScript OCR and computer vision preprocessing library built on [Tesseract.js](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fnaptha%2Ftesseract.js). Designed for high-accuracy English text, number, symbol, character-level bounding box, and text/background color extraction across clean documents, low-resolution scans, blurry photos, dark-mode UIs, colored KPI cards, and complex banners.

## Features

* **10-Method Image Preprocessing Pipeline**: Luminance & max-channel grayscale, percentile contrast stretch & CLAHE, Bradley-Roth adaptive thresholding & Otsu, median/Gaussian/box denoising, unsharp-mask sharpening, automatic 1x–4x upscaling, projection-profile deskewing, morphological open/close, uneven-illumination normalization, and multi-pass scoring.

* **Dual-Polarity & Colored-Card Recognition**: Runs complementary normal and CLAHE-inverted sparse passes (`PSM 11`) and merges non-overlapping high-confidence lines—capturing both dark-on-light and white-on-dark/colored badges in a single scan.

* **Character-, Word-, Line-, and Block-Level Output**: Returns exact coordinates (`x`, `y`, `width`, `height`, `bbox`), per-character confidence, and per-character foreground/background colors.

* **Color & WCAG Contrast Analysis**: Extracts dominant text and background RGB/HEX/color names, multi-color text distributions, polarity (`dark-on-light`, `light-on-dark`, etc.), and WCAG 2.1 contrast ratios (`AAA`, `AA`, `AA Large`).

* **Conservative Accuracy & Confidence Filtering**: Filters low-confidence graphic noise (`minConfidence: 60` by default), preserves raw `result.text` untouched, and provides a separate `result.correctedText` that repairs common OCR glyph errors without corrupting numbers or mixed alphanumeric codes.

## Installation & Quick Start

### Option 1: Direct HTML / CDN (No Build Tools)

Include Tesseract.js v5 (optional—`ocr-library.js` auto-loads it from CDN if omitted) and `ocr-library.js`:

```
<script src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"></script>
<script src="https://cdn.jsdelivr.net/gh/cpubyteofficial/ultra-ocr@v1.0.0/ocr-library.js"></script>

<script>
  async function runOCR(imageInput) {
    const result = await OCR.scan(imageInput, {
      language: "eng",
      detectCharacters: true,
      detectColors: true,
      enhanceImage: true,
      multiPass: true,
      correctText: true,
      preprocessingQuality: "high",
      minConfidence: 60,
      onProgress: (info) => console.log(`${info.stage}: ${info.progress}% - ${info.message}`)
    });

    console.log("Raw Text:", result.text);
    console.log("Corrected Text:", result.correctedText);
    console.log("Confidence:", result.confidence + "%");
    console.log("Characters:", result.characters);
    console.log("Colors:", result.colors);
  }
</script>


```

### Option 2: Local Files

Place `ocr-library.js` and `index.html` in the same folder and serve over HTTP:

```
python3 -m http.server 8000


```

Then open `http://localhost:8000` in your browser.

### Option 3: npm / CommonJS

```
npm install ultra-ocr-js tesseract.js


```

```
const OCR = require("ultra-ocr-js");


```

## Supported Inputs

`OCR.scan(image, options)` accepts any of the following:

* `File` or `Blob` (from `<input type="file">`, drag-and-drop, or clipboard paste)

* `string` (Image URL, Data URL, or Base64 image string)

* `HTMLImageElement` (`<img>`)

* `HTMLCanvasElement` / `OffscreenCanvas` (`<canvas>`)

* `ImageData` (`{ width, height, data }`)

* `ImageBitmap`

## API Reference

### `OCR.scan(image, options)`

Runs preprocessing, multi-pass OCR, color analysis, and text validation, returning a `Promise<OCRResult>`.

#### Options

| Option | Type | Default | Description | 
| ----- | ----- | ----- | ----- | 
| `language` | `string` | `"eng"` | Tesseract language code (e.g., `"eng"`, `"eng+osd"`, `"fra"`, `"deu"`, `"spa"`). | 
| `preprocessingQuality` | `string` | `"high"` | `"fast"` (1 pass), `"balanced"` (3 passes), `"high"` (5 passes), or `"ultra"` (6 passes). | 
| `enhanceImage` | `boolean` | `true` | Enables upscaling, deskewing, illumination normalization, contrast, and adaptive passes. | 
| `multiPass` | `boolean` | `true` | Runs multiple preprocessed variants, scores them, and merges dual-polarity lines. | 
| `minConfidence` | `number` | `60` | Minimum word/character confidence (0–100) kept in the final output. | 
| `detectCharacters` | `boolean` | `true` | Extracts individual character bounding boxes, confidences, and colors. | 
| `detectColors` | `boolean` | `true` | Estimates global and per-character text/background colors and WCAG contrast. | 
| `correctText` | `boolean` | `true` | Produces `correctedText` via conservative English dictionary repair (protects numbers/codes). | 
| `minTargetHeight` | `number` | `1100` | Automatically upscales small images (up to 4x) toward this target height. | 
| `maxDimension` | `number` | `2800` | Maximum width/height cap during preprocessing. | 
| `onProgress` | `function` | `null` | Callback receiving `{ stage, progress, message }`. | 

#### Return Value (`OCRResult`)

```
{
  "status": "ok",
  "message": "Recognized 42 characters using \"adaptive-normal\" pass.",
  "text": "Raw extracted text",
  "correctedText": "Conservatively corrected text",
  "confidence": 91.4,
  "characters": [
    {
      "char": "A",
      "confidence": 96.2,
      "bbox": { "x0": 24, "y0": 18, "x1": 40, "y1": 42 },
      "x": 24,
      "y": 18,
      "width": 16,
      "height": 24,
      "textColor": { "r": 15, "g": 23, "b": 42, "rgb": "rgb(15, 23, 42)", "hex": "#0f172a", "name": "Black" },
      "backgroundColor": { "r": 255, "g": 255, "b": 255, "rgb": "rgb(255, 255, 255)", "hex": "#ffffff", "name": "White" }
    }
  ],
  "words": [],
  "lines": [],
  "blocks": [],
  "colors": {
    "textColor": { "hex": "#0f172a", "rgb": "rgb(15, 23, 42)", "name": "Black" },
    "backgroundColor": { "hex": "#ffffff", "rgb": "rgb(255, 255, 255)", "name": "White" },
    "textColors": [],
    "contrastRatio": 17.85,
    "wcagLevel": "AAA",
    "polarity": "dark-on-light"
  },
  "corrections": [],
  "validation": {
    "wordCount": 8,
    "dictionaryMatches": 6,
    "englishScore": 100
  },
  "preprocessing": {
    "selectedMethod": "adaptive-normal",
    "scaleFactor": 1.5,
    "deskewAngle": 0,
    "previewDataUrl": "data:image/png;base64,..."
  },
  "passes": [],
  "timing": { "totalMs": 840 }
}


```

### `OCR.terminate()`

Terminates the underlying Tesseract.js Web Worker and frees memory when scanning is complete.

```
await OCR.terminate();


```

## Demo Application (`index.html`)

Open `index.html` via a local HTTP server or GitHub Pages to access:

* Drag-and-drop, file upload, URL loader, and clipboard paste (`Ctrl+V`)

* Interactive **Characters / Words / Lines** bounding-box overlay and **Original / Preprocessed** toggle

* **Minimum Text Confidence Filter** slider (default `60%`)

* Character-level inspector table, color swatches, WCAG contrast badge, and multi-pass comparison

* Built-in **10-Case Test Suite** covering high-res, low-res, blurry, small letters, mixed alphanumeric codes, symbols, dark-on-light, white-on-dark, colored text, and rotated text

## License

MIT License — free to use, modify, and distribute.