/**
 * UltraOCR (ocr-library.js)
 * Made by cpubyte.com (https://cpubyte.com) — https://github.com/cpubyteofficial/ultra-ocr
 * Advanced, modular JavaScript OCR library for ultra-quality English text,
 * number, symbol, character-level, and color/contrast recognition across
 * extremely low-quality to high-quality images.
 *
 * Supports: File/Blob, Image URL, HTMLImageElement, HTMLCanvasElement,
 * ImageData, ImageBitmap.
 *
 * UMD Export: window.OCR (browser), module.exports (CommonJS), globalThis.OCR.
 */
(function (root, factory) {
    if (typeof define === "function" && define.amd) {
        define([], factory);
    } else if (typeof module === "object" && module.exports) {
        module.exports = factory();
    } else {
        root.OCR = factory();
    }
}(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    // =========================================================================
    // 1. CONFIGURATION & CONSTANTS
    // =========================================================================
    const VERSION = "1.0.0";
    const TESSERACT_CDN_URLS = [
        "tesseract.min.js",
        "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js",
        "https://unpkg.com/tesseract.js@5/dist/tesseract.min.js"
    ];

    const DEFAULT_OPTIONS = {
        language: "eng",
        detectCharacters: true,
        detectColors: true,
        enhanceImage: true,
        multiPass: true,
        attentionLayer: true,
        correctText: true,
        preprocessingQuality: "high", // "fast" | "balanced" | "high" | "ultra"
        minConfidence: 75,
        maxDimension: 2800,
        minTargetHeight: 1100,
        onProgress: null,
        tesseractOptions: {}
    };

    // Compact high-frequency English dictionary for conservative OCR validation
    // and context-aware correction (never alters valid numbers or mixed codes).
    const ENGLISH_DICTIONARY = new Set((
        "a about above across act active actual actually add address admit adopt adult " +
        "after again against age agency agent ago agree ahead air all allow almost alone " +
        "along already also although always am among amount an and anger angle animal " +
        "another answer any anyone anything anyway anywhere apart appear apple apply " +
        "approach april area argue arm army around arrange arrive art article artist as " +
        "ask aspect assume at attack attempt attend attention attitude attorney attract " +
        "audience august author authority auto available average avoid award aware away " +
        "baby back bad bag balance ball band bank bar base basic basis be bear beat " +
        "beautiful because become bed before begin behavior behind believe benefit best " +
        "better between beyond big bill billion bit black blood blue board boat body " +
        "book born both bottom box boy break bring brother brown budget build building " +
        "burn business but buy by call camera campaign can cancer candidate capital car " +
        "card care career carry case catch cause cell center central century certain " +
        "certainly chair challenge chance change character charge check child children " +
        "choice choose church citizen city civil claim class clear clearly close coach " +
        "cold collection college color come commercial common community company compare " +
        "computer concern condition conference congress consider consumer contain continue " +
        "control cost could country couple course court cover create crime cultural " +
        "culture cup current customer cut dark data date daughter day dead deal death " +
        "debate decade decide decision deep defense degree democrat democratic describe " +
        "design despite detail determine develop development die difference different " +
        "difficult dinner direction director discover discuss discussion disease do doctor " +
        "dog door down draw dream drive drop drug during each early east easy eat " +
        "economic economy edge education effect effort eight either election else " +
        "employee end energy enjoy enough enter entire environment environmental " +
        "especially establish even evening event ever every everybody everyone everything " +
        "evidence exactly example executive exist expect experience expert explain eye " +
        "face fact factor fail fall family far fast father fear federal feel feeling few " +
        "field fight figure fill film final finally financial find fine finger finish " +
        "fire firm first fish five floor fly focus follow food foot for force foreign " +
        "forget form former forward four free friend from front full fund future game " +
        "garden gas general generation get girl give glass go goal good government great " +
        "green ground group grow growth guess gun guy hair half hand hang happen happy " +
        "hard have he head health hear heart heat heavy hello help her here herself high " +
        "him himself his history hit hold home hope hospital hot hotel hour house how " +
        "however huge human hundred husband i idea identify if image imagine impact " +
        "important improve in include including increase indeed indicate individual " +
        "industry information inside instead institution interest interesting " +
        "international interview into investment involve issue it item its itself job " +
        "join just keep key kid kill kind kitchen know knowledge land language large " +
        "last late later laugh law lawyer lay lead leader learn least leave left leg " +
        "legal less let letter level lie life light like likely line list listen little " +
        "live local long look lose loss lot love low machine magazine main maintain " +
        "major majority make man manage management manager many market marriage material " +
        "matter may maybe me mean measure media medical meet meeting member memory " +
        "mention message method middle might military million mind minute miss mission " +
        "model modern moment money month more morning most mother mouth move movement " +
        "movie mr mrs much music must my myself name nation national natural nature near " +
        "nearly necessary need network never new news newspaper next nice night no none " +
        "nor north not note nothing notice now number occur of off offer office officer " +
        "official often oh oil ok old on once one only onto open operation opportunity " +
        "option or order organization other others our out outside over own owner page " +
        "pain painting paper parent part participant particular particularly partner " +
        "party pass past patient pattern pay peace people per perform performance perhaps " +
        "period person personal phone physical pick picture piece place plan plant play " +
        "player pm point police policy political politics poor popular population " +
        "position positive possible power practice prepare present president pressure " +
        "pretty prevent price private probably problem process produce product " +
        "production professional professor program project property protect prove provide " +
        "public pull purpose push put quality question quick quickly quite race radio " +
        "raise range rate rather reach read ready real reality realize really reason " +
        "receive recent recently recognize record red reduce reflect region relate " +
        "relationship religious remain remember remove report represent republican " +
        "require research resource respond response responsibility rest result return " +
        "reveal rich right rise risk road rock role room rule run safe same save say " +
        "scene school science scientist score sea season seat second section security " +
        "see seek seem sell send senior sense series serious serve service set seven " +
        "several sex sexual shake share she shoot short shot should shoulder show side " +
        "sign significant similar simple simply since sing single sister sit site " +
        "situation six size skill skin small smile so social society soldier some " +
        "somebody someone something sometimes son song soon sort sound source south " +
        "southern space speak special specific speech spend sport spring staff stage " +
        "stand standard star start state statement station stay step still stock stop " +
        "store story strategy street strong structure student study stuff style subject " +
        "success successful such suddenly suffer suggest summer support sure surface " +
        "system table take talk task tax teach teacher team technology television tell " +
        "ten tend term test than thank that the their them themselves then theory there " +
        "these they thing think third this those though thought thousand threat three " +
        "through throughout throw thus time to today together tonight too top total " +
        "tough toward town trade traditional training travel treat treatment tree trial " +
        "trip trouble true truth try turn tv two type under understand unit until up " +
        "upon us use usually value various very victim view violence visit voice vote " +
        "wait walk wall want war watch water way we weapon wear week weight well west " +
        "western what whatever when where whether which while white who whole whom " +
        "whose why wide wife will win wind window wish with within without woman wonder " +
        "word work worker world worry would write writer wrong yard yeah year yes yet " +
        "you young your yourself quick brown fox jumps over lazy dog invoice receipt " +
        "total subtotal tax discount price qty quantity date order account login email " +
        "password username confirm submit cancel error warning success status code " +
        "serial version build release test sample text font size color contrast sharp " +
        "blurry clear pixel resolution rotated skewed lighting shadow gradient tense tenses present past future continuous perfect simple grammar noun pronoun verb adverb adjective syntax morpheme syllabus literature curriculum polytechnic publications alphabet apple ball cat dog elephant fish grapes hen jug kite lion monkey nest orange peacock queen rose swan telephone umbrella van watch yak zebra clicks impressions ctr position ranking queries traffic acquisition retention commerce brands cities orders visibility strategy growth"
    ).split(/\s+/));

    // =========================================================================
    // 2. UTILITY & ASYNC SCHEDULING HELPERS
    // =========================================================================
    function yieldToUI() {
        return new Promise((resolve) => {
            if (typeof setTimeout === "function") {
                setTimeout(resolve, 0);
            } else {
                resolve();
            }
        });
    }

    function clamp(v, min, max) {
        return v < min ? min : (v > max ? max : v);
    }

    function emitProgress(onProgress, stage, progress, message, extra) {
        if (typeof onProgress === "function") {
            try {
                onProgress({
                    stage,
                    progress: clamp(Math.round(progress), 0, 100),
                    message: message || stage,
                    ...(extra || {})
                });
            } catch (_) {
                // Never let user callback errors crash OCR pipeline
            }
        }
    }

    function createCanvas(width, height) {
        if (typeof document !== "undefined" && document.createElement) {
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(width));
            canvas.height = Math.max(1, Math.round(height));
            return canvas;
        }
        if (typeof OffscreenCanvas !== "undefined") {
            return new OffscreenCanvas(Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
        }
        throw new Error("Canvas API is not available in this environment.");
    }

    function releaseCanvas(canvas) {
        if (!canvas) return;
        try {
            canvas.width = 0;
            canvas.height = 0;
        } catch (_) {
            // Ignore
        }
    }

    function cloneImageData(imgData) {
        return {
            width: imgData.width,
            height: imgData.height,
            data: new Uint8ClampedArray(imgData.data)
        };
    }

    function imageDataToCanvas(imgData) {
        const canvas = createCanvas(imgData.width, imgData.height);
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const nativeData = typeof ImageData !== "undefined"
            ? new ImageData(new Uint8ClampedArray(imgData.data), imgData.width, imgData.height)
            : imgData;
        ctx.putImageData(nativeData, 0, 0);
        return canvas;
    }

    function imageDataToDataURL(imgData) {
        const canvas = imageDataToCanvas(imgData);
        try {
            if (typeof canvas.toDataURL === "function") {
                return canvas.toDataURL("image/png");
            }
            return null;
        } finally {
            releaseCanvas(canvas);
        }
    }

    // =========================================================================
    // 3. IMAGE INPUT LOADER (Upload, URL, Canvas, <img>, ImageData, ImageBitmap)
    // =========================================================================
    async function loadImageInput(input) {
        if (!input) {
            throw new Error("No image input provided.");
        }

        // Raw ImageData-like object { width, height, data }
        if (
            typeof input === "object" &&
            typeof input.width === "number" &&
            typeof input.height === "number" &&
            input.data &&
            input.data.length === input.width * input.height * 4
        ) {
            return {
                imageData: cloneImageData(input),
                width: input.width,
                height: input.height,
                sourceType: "ImageData"
            };
        }

        // HTMLCanvasElement or OffscreenCanvas
        if (
            (typeof HTMLCanvasElement !== "undefined" && input instanceof HTMLCanvasElement) ||
            (typeof OffscreenCanvas !== "undefined" && input instanceof OffscreenCanvas) ||
            (typeof input.getContext === "function" && typeof input.width === "number")
        ) {
            const ctx = input.getContext("2d", { willReadFrequently: true });
            const raw = ctx.getImageData(0, 0, input.width, input.height);
            return {
                imageData: cloneImageData(raw),
                width: input.width,
                height: input.height,
                sourceType: "Canvas"
            };
        }

        // ImageBitmap
        if (typeof ImageBitmap !== "undefined" && input instanceof ImageBitmap) {
            const canvas = createCanvas(input.width, input.height);
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(input, 0, 0);
            const raw = ctx.getImageData(0, 0, input.width, input.height);
            releaseCanvas(canvas);
            return {
                imageData: cloneImageData(raw),
                width: input.width,
                height: input.height,
                sourceType: "ImageBitmap"
            };
        }

        // HTMLImageElement
        if (typeof HTMLImageElement !== "undefined" && input instanceof HTMLImageElement) {
            if (!input.complete || input.naturalWidth === 0) {
                await new Promise((resolve, reject) => {
                    const onLoad = () => { cleanup(); resolve(); };
                    const onErr = () => { cleanup(); reject(new Error("Failed to load HTMLImageElement.")); };
                    const cleanup = () => {
                        input.removeEventListener("load", onLoad);
                        input.removeEventListener("error", onErr);
                    };
                    input.addEventListener("load", onLoad);
                    input.addEventListener("error", onErr);
                });
            }
            const w = input.naturalWidth || input.width;
            const h = input.naturalHeight || input.height;
            const canvas = createCanvas(w, h);
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(input, 0, 0, w, h);
            const raw = ctx.getImageData(0, 0, w, h);
            releaseCanvas(canvas);
            return {
                imageData: cloneImageData(raw),
                width: w,
                height: h,
                sourceType: "HTMLImageElement"
            };
        }

        // File or Blob
        if (typeof Blob !== "undefined" && input instanceof Blob) {
            const url = URL.createObjectURL(input);
            try {
                const loaded = await loadImageFromURL(url);
                loaded.sourceType = input instanceof File ? "File" : "Blob";
                loaded.fileName = input.name || null;
                return loaded;
            } finally {
                URL.revokeObjectURL(url);
            }
        }

        // URL / DataURL / Base64 string
        if (typeof input === "string") {
            const loaded = await loadImageFromURL(input);
            loaded.sourceType = input.startsWith("data:") ? "DataURL" : "URL";
            return loaded;
        }

        throw new Error("Unsupported image input type. Expected File, Blob, URL, HTMLImageElement, Canvas, ImageBitmap, or ImageData.");
    }

    function loadImageFromURL(url) {
        return new Promise((resolve, reject) => {
            if (typeof Image === "undefined") {
                reject(new Error("Image constructor is not available in this environment."));
                return;
            }
            const img = new Image();
            if (!url.startsWith("data:") && !url.startsWith("blob:")) {
                img.crossOrigin = "anonymous";
            }
            img.onload = () => {
                try {
                    const w = img.naturalWidth || img.width;
                    const h = img.naturalHeight || img.height;
                    const canvas = createCanvas(w, h);
                    const ctx = canvas.getContext("2d", { willReadFrequently: true });
                    ctx.drawImage(img, 0, 0, w, h);
                    const raw = ctx.getImageData(0, 0, w, h);
                    releaseCanvas(canvas);
                    resolve({
                        imageData: cloneImageData(raw),
                        width: w,
                        height: h,
                        sourceType: "URL"
                    });
                } catch (err) {
                    reject(new Error("Unable to read image pixels (possible CORS restriction): " + err.message));
                }
            };
            img.onerror = () => reject(new Error("Failed to load image from URL."));
            img.src = url;
        });
    }

    // =========================================================================
    // 4. COMPUTER VISION & IMAGE PREPROCESSING PIPELINE (10 METHODS)
    // =========================================================================
    const ImageProcessor = {
        /**
         * Resize ImageData using high-quality canvas interpolation (or bilinear fallback).
         */
        resize(imgData, targetW, targetH, smoothingQuality = "high") {
            const w = Math.max(1, Math.round(targetW));
            const h = Math.max(1, Math.round(targetH));
            if (w === imgData.width && h === imgData.height) {
                return cloneImageData(imgData);
            }
            if (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined") {
                const srcCanvas = imageDataToCanvas(imgData);
                const dstCanvas = createCanvas(w, h);
                const ctx = dstCanvas.getContext("2d", { willReadFrequently: true });
                ctx.imageSmoothingEnabled = smoothingQuality !== "pixelated";
                if (ctx.imageSmoothingEnabled && "imageSmoothingQuality" in ctx) {
                    ctx.imageSmoothingQuality = smoothingQuality;
                }
                ctx.drawImage(srcCanvas, 0, 0, w, h);
                const out = cloneImageData(ctx.getImageData(0, 0, w, h));
                releaseCanvas(srcCanvas);
                releaseCanvas(dstCanvas);
                return out;
            }
            // Pure-JS bilinear fallback (for headless Node.js testing)
            const out = new Uint8ClampedArray(w * h * 4);
            const xRatio = (imgData.width - 1) / Math.max(1, w - 1);
            const yRatio = (imgData.height - 1) / Math.max(1, h - 1);
            const src = imgData.data;
            for (let y = 0; y < h; y++) {
                const gy = y * yRatio;
                const y0 = Math.floor(gy);
                const y1 = Math.min(imgData.height - 1, y0 + 1);
                const wy = gy - y0;
                for (let x = 0; x < w; x++) {
                    const gx = x * xRatio;
                    const x0 = Math.floor(gx);
                    const x1 = Math.min(imgData.width - 1, x0 + 1);
                    const wx = gx - x0;
                    const i00 = (y0 * imgData.width + x0) * 4;
                    const i10 = (y0 * imgData.width + x1) * 4;
                    const i01 = (y1 * imgData.width + x0) * 4;
                    const i11 = (y1 * imgData.width + x1) * 4;
                    const dstIdx = (y * w + x) * 4;
                    for (let c = 0; c < 4; c++) {
                        const top = src[i00 + c] * (1 - wx) + src[i10 + c] * wx;
                        const bot = src[i01 + c] * (1 - wx) + src[i11 + c] * wx;
                        out[dstIdx + c] = Math.round(top * (1 - wy) + bot * wy);
                    }
                }
            }
            return { width: w, height: h, data: out };
        },

        /**
         * Method 1: Grayscale conversion.
         * Supports "luminance" (ITU-R BT.601), "max-contrast" (selects channel or
         * difference with highest dynamic range for colored text on colored bg).
         */
        toGrayscale(imgData, mode = "luminance") {
            const { width, height, data } = imgData;
            const n = width * height;
            const gray = new Uint8Array(n);

            if (mode === "max-contrast") {
                // Evaluate R, G, B, and Luma std-dev on a subsample
                const step = Math.max(1, Math.floor(n / 8000));
                const stats = [0, 0, 0, 0];
                const sq = [0, 0, 0, 0];
                let count = 0;
                for (let i = 0; i < n; i += step) {
                    const p = i * 4;
                    const r = data[p], g = data[p + 1], b = data[p + 2];
                    const l = 0.299 * r + 0.587 * g + 0.114 * b;
                    const vals = [r, g, b, l];
                    for (let k = 0; k < 4; k++) {
                        stats[k] += vals[k];
                        sq[k] += vals[k] * vals[k];
                    }
                    count++;
                }
                let bestIdx = 3;
                let bestVar = -1;
                for (let k = 0; k < 4; k++) {
                    const mean = stats[k] / count;
                    const v = sq[k] / count - mean * mean;
                    if (v > bestVar) {
                        bestVar = v;
                        bestIdx = k;
                    }
                }
                if (bestIdx < 3) {
                    for (let i = 0; i < n; i++) {
                        gray[i] = data[i * 4 + bestIdx];
                    }
                    return gray;
                }
            }

            for (let i = 0; i < n; i++) {
                const p = i * 4;
                // Alpha-composite against white if semi-transparent
                const a = data[p + 3] / 255;
                const r = data[p] * a + 255 * (1 - a);
                const g = data[p + 1] * a + 255 * (1 - a);
                const b = data[p + 2] * a + 255 * (1 - a);
                gray[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
            }
            return gray;
        },

        grayToImageData(gray, width, height) {
            const out = new Uint8ClampedArray(width * height * 4);
            for (let i = 0; i < gray.length; i++) {
                const v = gray[i];
                const p = i * 4;
                out[p] = v;
                out[p + 1] = v;
                out[p + 2] = v;
                out[p + 3] = 255;
            }
            return { width, height, data: out };
        },

        /**
         * Diagnostics: Estimate blur (Laplacian variance), contrast, noise, and polarity.
         */
        analyzeQuality(gray, width, height) {
            const hist = new Uint32Array(256);
            let sum = 0;
            for (let i = 0; i < gray.length; i++) {
                hist[gray[i]]++;
                sum += gray[i];
            }
            const mean = sum / gray.length;

            // Percentiles
            let acc = 0, p5 = 0, p50 = 128, p95 = 255;
            const n = gray.length;
            for (let i = 0; i < 256; i++) {
                acc += hist[i];
                if (acc <= n * 0.05) p5 = i;
                if (acc <= n * 0.50) p50 = i;
                if (acc <= n * 0.95) p95 = i;
            }
            const contrastSpan = p95 - p5;

            // Laplacian variance on center/subsampled grid for sharpness
            let lapSum = 0, lapSq = 0, lapCount = 0;
            const stepY = Math.max(1, Math.floor(height / 200));
            const stepX = Math.max(1, Math.floor(width / 200));
            for (let y = 1; y < height - 1; y += stepY) {
                for (let x = 1; x < width - 1; x += stepX) {
                    const idx = y * width + x;
                    const lap = 4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - width] - gray[idx + width];
                    lapSum += lap;
                    lapSq += lap * lap;
                    lapCount++;
                }
            }
            const lapMean = lapCount ? lapSum / lapCount : 0;
            const lapVariance = lapCount ? (lapSq / lapCount - lapMean * lapMean) : 0;

            // Border vs center polarity heuristic (light text on dark bg vs dark on light)
            let borderSum = 0, borderCount = 0;
            for (let x = 0; x < width; x++) {
                borderSum += gray[x] + gray[(height - 1) * width + x];
                borderCount += 2;
            }
            for (let y = 0; y < height; y++) {
                borderSum += gray[y * width] + gray[y * width + (width - 1)];
                borderCount += 2;
            }
            const borderMean = borderSum / Math.max(1, borderCount);
            const isDarkBackground = p50 < 110;

            return {
                meanBrightness: Math.round(mean),
                medianBrightness: p50,
                contrastSpan,
                isLowContrast: contrastSpan < 70,
                laplacianVariance: Math.round(lapVariance),
                isBlurry: lapVariance < 180,
                isLowRes: width < 600 || height < 250,
                isDarkBackground
            };
        },

        /**
         * Method 2: Contrast enhancement (Percentile Stretch + CLAHE).
         */
        stretchContrast(gray, clipLow = 0.01, clipHigh = 0.99) {
            const hist = new Uint32Array(256);
            for (let i = 0; i < gray.length; i++) hist[gray[i]]++;
            const n = gray.length;
            let low = 0, high = 255, acc = 0;
            for (let i = 0; i < 256; i++) {
                acc += hist[i];
                if (acc <= n * clipLow) low = i;
                if (acc <= n * clipHigh) high = i;
            }
            if (high <= low + 2) return new Uint8Array(gray);
            const out = new Uint8Array(n);
            const scale = 255 / (high - low);
            for (let i = 0; i < n; i++) {
                out[i] = clamp(Math.round((gray[i] - low) * scale), 0, 255);
            }
            return out;
        },

        clahe(gray, width, height, gridSize = 8, clipLimit = 2.5) {
            const out = new Uint8Array(gray.length);
            const tilesX = Math.min(gridSize, Math.max(2, Math.floor(width / 32)));
            const tilesY = Math.min(gridSize, Math.max(2, Math.floor(height / 32)));
            const tileW = width / tilesX;
            const tileH = height / tilesY;

            const cdfs = [];
            for (let ty = 0; ty < tilesY; ty++) {
                cdfs[ty] = [];
                const y0 = Math.floor(ty * tileH);
                const y1 = Math.min(height, Math.floor((ty + 1) * tileH));
                for (let tx = 0; tx < tilesX; tx++) {
                    const x0 = Math.floor(tx * tileW);
                    const x1 = Math.min(width, Math.floor((tx + 1) * tileW));
                    const hist = new Float32Array(256);
                    let count = 0;
                    for (let y = y0; y < y1; y++) {
                        for (let x = x0; x < x1; x++) {
                            hist[gray[y * width + x]]++;
                            count++;
                        }
                    }
                    const limit = Math.max(1, (clipLimit * count) / 256);
                    let excess = 0;
                    for (let i = 0; i < 256; i++) {
                        if (hist[i] > limit) {
                            excess += hist[i] - limit;
                            hist[i] = limit;
                        }
                    }
                    const redist = excess / 256;
                    const cdf = new Uint8Array(256);
                    let running = 0;
                    for (let i = 0; i < 256; i++) {
                        running += hist[i] + redist;
                        cdf[i] = clamp(Math.round((running / Math.max(1, count)) * 255), 0, 255);
                    }
                    cdfs[ty][tx] = cdf;
                }
            }

            // Bilinear interpolation across tile centers
            for (let y = 0; y < height; y++) {
                const fy = (y + 0.5) / tileH - 0.5;
                const ty0 = clamp(Math.floor(fy), 0, tilesY - 1);
                const ty1 = clamp(ty0 + 1, 0, tilesY - 1);
                const wy = clamp(fy - ty0, 0, 1);
                for (let x = 0; x < width; x++) {
                    const fx = (x + 0.5) / tileW - 0.5;
                    const tx0 = clamp(Math.floor(fx), 0, tilesX - 1);
                    const tx1 = clamp(tx0 + 1, 0, tilesX - 1);
                    const wx = clamp(fx - tx0, 0, 1);
                    const v = gray[y * width + x];
                    const top = cdfs[ty0][tx0][v] * (1 - wx) + cdfs[ty0][tx1][v] * wx;
                    const bot = cdfs[ty1][tx0][v] * (1 - wx) + cdfs[ty1][tx1][v] * wx;
                    out[y * width + x] = clamp(Math.round(top * (1 - wy) + bot * wy), 0, 255);
                }
            }
            return out;
        },

        /**
         * Method 9: Brightness & uneven illumination correction.
         * Estimates background via separable box blur and normalizes foreground.
         */
        normalizeIllumination(gray, width, height, radius = 25) {
            const bg = this.boxBlur(gray, width, height, radius);
            const out = new Uint8Array(gray.length);
            for (let i = 0; i < gray.length; i++) {
                const b = Math.max(20, bg[i]);
                // Divide out uneven lighting gradient and map background near 245
                const ratio = (gray[i] / b) * 235;
                out[i] = clamp(Math.round(ratio), 0, 255);
            }
            return out;
        },

        correctGamma(gray, gamma = 1.0) {
            if (Math.abs(gamma - 1.0) < 0.02) return new Uint8Array(gray);
            const lut = new Uint8Array(256);
            const inv = 1 / gamma;
            for (let i = 0; i < 256; i++) {
                lut[i] = clamp(Math.round(Math.pow(i / 255, inv) * 255), 0, 255);
            }
            const out = new Uint8Array(gray.length);
            for (let i = 0; i < gray.length; i++) out[i] = lut[gray[i]];
            return out;
        },

        /**
         * Method 4: Noise reduction (Fast separable Box Blur, Gaussian 3x3, Median 3x3).
         */
        boxBlur(gray, width, height, radius = 15) {
            const temp = new Float32Array(width * height);
            const out = new Uint8Array(width * height);
            const r = Math.max(1, Math.min(radius, Math.floor(Math.min(width, height) / 3)));

            // Horizontal pass using sliding window
            for (let y = 0; y < height; y++) {
                const row = y * width;
                let sum = 0;
                for (let x = -r; x <= r; x++) {
                    sum += gray[row + clamp(x, 0, width - 1)];
                }
                for (let x = 0; x < width; x++) {
                    temp[row + x] = sum / (2 * r + 1);
                    const addX = clamp(x + r + 1, 0, width - 1);
                    const remX = clamp(x - r, 0, width - 1);
                    sum += gray[row + addX] - gray[row + remX];
                }
            }

            // Vertical pass
            for (let x = 0; x < width; x++) {
                let sum = 0;
                for (let y = -r; y <= r; y++) {
                    sum += temp[clamp(y, 0, height - 1) * width + x];
                }
                for (let y = 0; y < height; y++) {
                    out[y * width + x] = clamp(Math.round(sum / (2 * r + 1)), 0, 255);
                    const addY = clamp(y + r + 1, 0, height - 1);
                    const remY = clamp(y - r, 0, height - 1);
                    sum += temp[addY * width + x] - temp[remY * width + x];
                }
            }
            return out;
        },

        gaussianBlur3x3(gray, width, height) {
            const out = new Uint8Array(gray.length);
            for (let y = 0; y < height; y++) {
                const ym = Math.max(0, y - 1) * width;
                const y0 = y * width;
                const yp = Math.min(height - 1, y + 1) * width;
                for (let x = 0; x < width; x++) {
                    const xm = Math.max(0, x - 1);
                    const xp = Math.min(width - 1, x + 1);
                    const val = (
                        gray[ym + xm] + 2 * gray[ym + x] + gray[ym + xp] +
                        2 * gray[y0 + xm] + 4 * gray[y0 + x] + 2 * gray[y0 + xp] +
                        gray[yp + xm] + 2 * gray[yp + x] + gray[yp + xp]
                    ) >> 4;
                    out[y0 + x] = val;
                }
            }
            return out;
        },

        medianFilter3x3(gray, width, height) {
            const out = new Uint8Array(gray.length);
            const win = new Uint8Array(9);
            for (let y = 0; y < height; y++) {
                const ym = Math.max(0, y - 1) * width;
                const y0 = y * width;
                const yp = Math.min(height - 1, y + 1) * width;
                for (let x = 0; x < width; x++) {
                    const xm = Math.max(0, x - 1);
                    const xp = Math.min(width - 1, x + 1);
                    win[0] = gray[ym + xm]; win[1] = gray[ym + x]; win[2] = gray[ym + xp];
                    win[3] = gray[y0 + xm]; win[4] = gray[y0 + x]; win[5] = gray[y0 + xp];
                    win[6] = gray[yp + xm]; win[7] = gray[yp + x]; win[8] = gray[yp + xp];
                    // Insertion sort on 9 elements (very fast)
                    for (let i = 1; i < 9; i++) {
                        const key = win[i];
                        let j = i - 1;
                        while (j >= 0 && win[j] > key) {
                            win[j + 1] = win[j];
                            j--;
                        }
                        win[j + 1] = key;
                    }
                    out[y0 + x] = win[4];
                }
            }
            return out;
        },

        /**
         * Method 5: Sharpening (Unsharp Mask).
         */
        unsharpMask(gray, width, height, amount = 1.4, radius = 2) {
            const blurred = radius <= 1
                ? this.gaussianBlur3x3(gray, width, height)
                : this.boxBlur(gray, width, height, radius);
            const out = new Uint8Array(gray.length);
            for (let i = 0; i < gray.length; i++) {
                const sharp = gray[i] + amount * (gray[i] - blurred[i]);
                out[i] = clamp(Math.round(sharp), 0, 255);
            }
            return out;
        },

        /**
         * Method 3: Adaptive thresholding (Bradley-Roth integral image O(N)) & Otsu.
         */
        otsuThreshold(gray) {
            const hist = new Uint32Array(256);
            for (let i = 0; i < gray.length; i++) hist[gray[i]]++;
            const total = gray.length;
            let sum = 0;
            for (let i = 0; i < 256; i++) sum += i * hist[i];
            let sumB = 0, wB = 0, maxVar = 0, thresh = 128;
            for (let t = 0; t < 256; t++) {
                wB += hist[t];
                if (wB === 0) continue;
                const wF = total - wB;
                if (wF === 0) break;
                sumB += t * hist[t];
                const mB = sumB / wB;
                const mF = (sum - sumB) / wF;
                const between = wB * wF * (mB - mF) * (mB - mF);
                if (between > maxVar) {
                    maxVar = between;
                    thresh = t;
                }
            }
            const out = new Uint8Array(gray.length);
            for (let i = 0; i < gray.length; i++) {
                out[i] = gray[i] <= thresh ? 0 : 255;
            }
            return { binary: out, threshold: thresh };
        },

        adaptiveThreshold(gray, width, height, windowRatio = 0.04, tPercent = 0.12) {
            const integral = new Float64Array(width * height);
            for (let y = 0; y < height; y++) {
                let rowSum = 0;
                const row = y * width;
                for (let x = 0; x < width; x++) {
                    rowSum += gray[row + x];
                    integral[row + x] = rowSum + (y > 0 ? integral[(y - 1) * width + x] : 0);
                }
            }
            const s = Math.max(15, Math.round(Math.min(width, height) * windowRatio));
            const half = Math.floor(s / 2);
            const out = new Uint8Array(width * height);
            const factor = 1.0 - tPercent;

            for (let y = 0; y < height; y++) {
                const y1 = Math.max(0, y - half);
                const y2 = Math.min(height - 1, y + half);
                const row = y * width;
                for (let x = 0; x < width; x++) {
                    const x1 = Math.max(0, x - half);
                    const x2 = Math.min(width - 1, x + half);
                    const count = (x2 - x1 + 1) * (y2 - y1 + 1);
                    const sum =
                        integral[y2 * width + x2] -
                        (y1 > 0 ? integral[(y1 - 1) * width + x2] : 0) -
                        (x1 > 0 ? integral[y2 * width + (x1 - 1)] : 0) +
                        (y1 > 0 && x1 > 0 ? integral[(y1 - 1) * width + (x1 - 1)] : 0);
                    out[row + x] = (gray[row + x] * count) <= (sum * factor) ? 0 : 255;
                }
            }
            return out;
        },

        /**
         * Method 8: Morphological image processing (Binary Erode, Dilate, Open, Close).
         * Assumes dark foreground (0) on white background (255).
         */
        erodeForeground(bin, width, height) {
            // Thickens dark strokes (dilates dark pixels = min filter)
            const out = new Uint8Array(bin.length);
            for (let y = 0; y < height; y++) {
                const ym = Math.max(0, y - 1) * width;
                const y0 = y * width;
                const yp = Math.min(height - 1, y + 1) * width;
                for (let x = 0; x < width; x++) {
                    const xm = Math.max(0, x - 1);
                    const xp = Math.min(width - 1, x + 1);
                    const m = Math.min(
                        bin[ym + x], bin[y0 + xm], bin[y0 + x], bin[y0 + xp], bin[yp + x]
                    );
                    out[y0 + x] = m;
                }
            }
            return out;
        },

        dilateForeground(bin, width, height) {
            // Thins dark strokes / removes isolated dark noise specks (max filter)
            const out = new Uint8Array(bin.length);
            for (let y = 0; y < height; y++) {
                const ym = Math.max(0, y - 1) * width;
                const y0 = y * width;
                const yp = Math.min(height - 1, y + 1) * width;
                for (let x = 0; x < width; x++) {
                    const xm = Math.max(0, x - 1);
                    const xp = Math.min(width - 1, x + 1);
                    const m = Math.max(
                        bin[ym + x], bin[y0 + xm], bin[y0 + x], bin[y0 + xp], bin[yp + x]
                    );
                    out[y0 + x] = m;
                }
            }
            return out;
        },

        morphOpen(bin, width, height) {
            // Remove small dark noise specks while preserving character structure
            return this.erodeForeground(this.dilateForeground(bin, width, height), width, height);
        },

        morphClose(bin, width, height) {
            // Bridge broken strokes in faded or low-res characters
            return this.dilateForeground(this.erodeForeground(bin, width, height), width, height);
        },

        invertGray(gray) {
            const out = new Uint8Array(gray.length);
            for (let i = 0; i < gray.length; i++) out[i] = 255 - gray[i];
            return out;
        },

        /**
         * Method 7: Deskewing via Horizontal Projection Profile variance maximization.
         * Sweeps angles from -15 to +15 degrees and rotates if |angle| >= 0.75 deg.
         */
        estimateSkewAngle(gray, width, height) {
            // Downsample to <= 260px wide for fast angle search
            const scale = Math.min(1, 260 / Math.max(width, height));
            const sw = Math.max(32, Math.round(width * scale));
            const sh = Math.max(32, Math.round(height * scale));
            const smallImg = this.resize(this.grayToImageData(gray, width, height), sw, sh, "medium");
            const smallGray = this.toGrayscale(smallImg, "luminance");
            const { binary } = this.otsuThreshold(smallGray);

            const scoreAngle = (deg) => {
                const rad = (deg * Math.PI) / 180;
                const cos = Math.cos(rad);
                const sin = Math.sin(rad);
                const cx = sw / 2;
                const cy = sh / 2;
                const proj = new Int32Array(sh + 40);
                for (let y = 0; y < sh; y += 2) {
                    const dy = y - cy;
                    for (let x = 0; x < sw; x += 2) {
                        if (binary[y * sw + x] === 0) {
                            const ry = Math.round((x - cx) * sin + dy * cos + cy + 20);
                            if (ry >= 0 && ry < proj.length) proj[ry]++;
                        }
                    }
                }
                let variance = 0;
                for (let i = 0; i < proj.length; i++) variance += proj[i] * proj[i];
                return variance;
            };

            const zeroScore = scoreAngle(0);
            let bestAngle = 0;
            let bestScore = zeroScore;
            // Coarse sweep: -15 to +15 step 1.5
            for (let a = -15; a <= 15; a += 1.5) {
                const s = scoreAngle(a);
                if (s > bestScore) {
                    bestScore = s;
                    bestAngle = a;
                }
            }
            // Fine sweep around bestAngle: +-1.5 step 0.25
            const center = bestAngle;
            for (let a = center - 1.5; a <= center + 1.5; a += 0.25) {
                const s = scoreAngle(a);
                if (s > bestScore) {
                    bestScore = s;
                    bestAngle = a;
                }
            }
            if (bestScore <= zeroScore * 1.12) return 0;
            return Math.abs(bestAngle) < 0.75 ? 0 : Number((-bestAngle).toFixed(2));
        },

        rotateImageData(imgData, angleDeg, bgColor = [255, 255, 255]) {
            if (!angleDeg || Math.abs(angleDeg) < 0.2) return cloneImageData(imgData);
            const rad = (angleDeg * Math.PI) / 180;
            const cos = Math.abs(Math.cos(rad));
            const sin = Math.abs(Math.sin(rad));
            const newW = Math.ceil(imgData.width * cos + imgData.height * sin);
            const newH = Math.ceil(imgData.width * sin + imgData.height * cos);

            if (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined") {
                const srcCanvas = imageDataToCanvas(imgData);
                const dstCanvas = createCanvas(newW, newH);
                const ctx = dstCanvas.getContext("2d", { willReadFrequently: true });
                ctx.fillStyle = `rgb(${bgColor[0]},${bgColor[1]},${bgColor[2]})`;
                ctx.fillRect(0, 0, newW, newH);
                ctx.translate(newW / 2, newH / 2);
                ctx.rotate(rad);
                ctx.drawImage(srcCanvas, -imgData.width / 2, -imgData.height / 2);
                const out = cloneImageData(ctx.getImageData(0, 0, newW, newH));
                releaseCanvas(srcCanvas);
                releaseCanvas(dstCanvas);
                return out;
            }
            return cloneImageData(imgData);
        },

        /**
         * Add white border padding around image (improves Tesseract accuracy on edge text).
         */
        addPadding(imgData, pad = 20, bg = [255, 255, 255]) {
            const w = imgData.width + pad * 2;
            const h = imgData.height + pad * 2;
            const out = new Uint8ClampedArray(w * h * 4);
            for (let i = 0; i < out.length; i += 4) {
                out[i] = bg[0];
                out[i + 1] = bg[1];
                out[i + 2] = bg[2];
                out[i + 3] = 255;
            }
            for (let y = 0; y < imgData.height; y++) {
                const srcStart = y * imgData.width * 4;
                const dstStart = ((y + pad) * w + pad) * 4;
                out.set(imgData.data.subarray(srcStart, srcStart + imgData.width * 4), dstStart);
            }
            return { width: w, height: h, data: out };
        },

        /**
         * Method 10: Build multiple targeted preprocessing candidates for Multi-Pass OCR.
         */
        async buildCandidates(rawImageData, options) {
            const quality = options.preprocessingQuality || "high";
            const origW = rawImageData.width;
            const origH = rawImageData.height;

            // Step A: Upscale small/low-res/pixelated images so character height >= ~30px
            let scaleFactor = 1;
            const minDim = Math.min(origW, origH);
            const maxDim = Math.max(origW, origH);
            const maxScale = origH < 450 ? 4.0 : 3.0;
            if (origH < options.minTargetHeight && maxDim < options.maxDimension) {
                scaleFactor = Math.min(
                    maxScale,
                    options.minTargetHeight / Math.max(1, origH),
                    options.maxDimension / Math.max(1, maxDim)
                );
                scaleFactor = Math.max(1, Number(scaleFactor.toFixed(2)));
            } else if (maxDim > options.maxDimension) {
                scaleFactor = Number((options.maxDimension / maxDim).toFixed(3));
            }

            const scaled = scaleFactor !== 1
                ? this.resize(rawImageData, origW * scaleFactor, origH * scaleFactor, "high")
                : cloneImageData(rawImageData);

            const w = scaled.width;
            const h = scaled.height;
            const baseGray = this.toGrayscale(scaled, "luminance");
            const diag = this.analyzeQuality(baseGray, w, h);

            await yieldToUI();

            // Estimate skew angle and deskew if needed
            const skewAngle = options.enhanceImage ? this.estimateSkewAngle(baseGray, w, h) : 0;
            const deskewed = skewAngle !== 0
                ? this.rotateImageData(scaled, skewAngle, diag.isDarkBackground ? [15, 15, 15] : [255, 255, 255])
                : scaled;
            const dw = deskewed.width;
            const dh = deskewed.height;
            const pad = 20;

            const makeVariant = (name, psm, grayArr, invertIfDark = true) => {
                let g = grayArr;
                if (invertIfDark && diag.isDarkBackground) {
                    g = this.invertGray(g);
                }
                const imgD = this.addPadding(this.grayToImageData(g, dw, dh), pad, [255, 255, 255]);
                return {
                    name,
                    psm,
                    imageData: imgD,
                    scaleFactor,
                    pad,
                    skewAngle,
                    offsetX: Math.round((dw - w) / 2),
                    offsetY: Math.round((dh - h) / 2)
                };
            };

            if (!options.enhanceImage) {
                const padded = this.addPadding(scaled, pad, [255, 255, 255]);
                return {
                    diagnostics: { ...diag, scaleFactor, skewAngle },
                    candidates: [{
                        name: "original",
                        psm: "3",
                        imageData: padded,
                        scaleFactor,
                        pad,
                        skewAngle: 0,
                        offsetX: 0,
                        offsetY: 0
                    }]
                };
            }

            const candidates = [];
            const dGray = this.toGrayscale(deskewed, "luminance");

            // Pass 1: Balanced Clean (Illumination Norm + Contrast Stretch + Light Unsharp)
            let p1 = diag.isDarkBackground ? this.invertGray(dGray) : dGray;
            p1 = this.normalizeIllumination(p1, dw, dh, Math.max(18, Math.round(Math.min(dw, dh) * 0.05)));
            p1 = this.stretchContrast(p1, 0.01, 0.99);
            p1 = this.unsharpMask(p1, dw, dh, diag.isBlurry ? 1.8 : 1.0, 1);
            candidates.push(makeVariant("balanced-clean", "3", p1, false));

            if (!options.multiPass || quality === "fast") {
                return { diagnostics: { ...diag, scaleFactor, skewAngle }, candidates };
            }

            await yieldToUI();

            // Pass 2: Adaptive Normal (PSM 11) - dark text on white/yellow/orange/colored cards
            const normRadius = Math.max(16, Math.round(Math.min(dw, dh) * 0.04));
            let pNorm = this.normalizeIllumination(dGray, dw, dh, normRadius);
            pNorm = this.unsharpMask(pNorm, dw, dh, 1.0, 1);
            const bNorm = this.adaptiveThreshold(pNorm, dw, dh, 0.032, 0.085);
            candidates.push(makeVariant("adaptive-normal", "11", bNorm, false));

            // Pass 3: Adaptive Inverted (PSM 11) - white/light text on blue/purple/teal/dark cards & pills
            let pInv = this.invertGray(dGray);
            pInv = this.medianFilter3x3(pInv, dw, dh);
            pInv = this.clahe(pInv, dw, dh, 8, 2.2);
            pInv = this.unsharpMask(pInv, dw, dh, 1.1, 1);
            const bInv = this.adaptiveThreshold(pInv, dw, dh, 0.05, 0.075);
            candidates.push(makeVariant("adaptive-inverted", "11", bInv, false));

            if (quality === "balanced") {
                return { diagnostics: { ...diag, scaleFactor, skewAngle }, candidates };
            }

            await yieldToUI();

            // Pass 4: Sparse Scene Grayscale (PSM 11) - clean grayscale for high-res banners & UI
            let pSparse = this.stretchContrast(dGray, 0.01, 0.99);
            pSparse = this.unsharpMask(pSparse, dw, dh, 1.1, 1);
            candidates.push(makeVariant("sparse-scene", "11", diag.isDarkBackground ? this.invertGray(pSparse) : pSparse, false));

            // Pass 5: Adaptive CLAHE + Morphology (PSM 6) - shadows/gradients/noise
            let p2 = diag.isDarkBackground ? this.invertGray(dGray) : dGray;
            p2 = this.medianFilter3x3(p2, dw, dh);
            p2 = this.clahe(p2, dw, dh, 8, 2.5);
            let b2 = this.adaptiveThreshold(p2, dw, dh, 0.045, 0.11);
            b2 = diag.isLowContrast ? this.morphClose(b2, dw, dh) : this.morphOpen(b2, dw, dh);
            candidates.push(makeVariant("adaptive-binary", "6", b2, false));

            if (quality === "ultra" || diag.isBlurry || diag.isLowRes) {
                await yieldToUI();
                // Pass 5: Deblur & High-Sharp Otsu (blurry, compressed, or small text)
                let p3 = diag.isDarkBackground ? this.invertGray(dGray) : dGray;
                p3 = this.gaussianBlur3x3(p3, dw, dh);
                p3 = this.unsharpMask(p3, dw, dh, 2.2, 2);
                p3 = this.stretchContrast(p3, 0.02, 0.98);
                const { binary: b3 } = this.otsuThreshold(p3);
                candidates.push(makeVariant("deblur-sharpen", "6", b3, false));
            }

            return {
                diagnostics: { ...diag, scaleFactor, skewAngle },
                candidates
            };
        }
    };

    // =========================================================================
    // 4B. TEXT ATTENTION LAYER (SALIENCY + CONNECTED-COMPONENT ROI PROPOSALS)
    // =========================================================================
    const TextAttentionLayer = {
        /**
         * Compute a stroke-gradient & local-contrast attention map, then extract
         * connected word/line Region-of-Interest (ROI) boxes with attention scores.
         */
        detectRegions(imgData, maxRegions = 18) {
            const origW = imgData.width;
            const origH = imgData.height;
            // Work at <= 480px max dimension for fast O(N) attention proposals
            const scale = Math.min(1, 480 / Math.max(origW, origH));
            const w = Math.max(32, Math.round(origW * scale));
            const h = Math.max(32, Math.round(origH * scale));
            const small = scale < 1 ? ImageProcessor.resize(imgData, w, h, "medium") : imgData;
            const gray = ImageProcessor.toGrayscale(small, "max-contrast");

            // Horizontal & vertical Sobel-like gradient magnitude (highlights character strokes)
            const grad = new Uint8Array(w * h);
            let gradSum = 0;
            for (let y = 1; y < h - 1; y++) {
                const row = y * w;
                for (let x = 1; x < w - 1; x++) {
                    const gx = Math.abs(gray[row + x + 1] - gray[row + x - 1]);
                    const gy = Math.abs(gray[(y + 1) * w + x] - gray[(y - 1) * w + x]);
                    const mag = Math.min(255, gx + (gy >> 1));
                    grad[row + x] = mag;
                    gradSum += mag;
                }
            }
            const meanGrad = gradSum / Math.max(1, w * h);
            const thresh = Math.max(22, Math.min(90, meanGrad * 1.65));

            // Binary stroke mask
            const mask = new Uint8Array(w * h);
            for (let i = 0; i < w * h; i++) {
                mask[i] = grad[i] >= thresh ? 1 : 0;
            }

            // Horizontal smearing (connects adjacent letters into word/phrase attention blobs)
            const smearR = Math.max(3, Math.round(w * 0.015));
            const smeared = new Uint8Array(w * h);
            for (let y = 0; y < h; y++) {
                const row = y * w;
                let count = 0;
                for (let x = 0; x < Math.min(w, smearR); x++) count += mask[row + x];
                for (let x = 0; x < w; x++) {
                    if (x + smearR < w) count += mask[row + x + smearR];
                    if (x - smearR - 1 >= 0) count -= mask[row + x - smearR - 1];
                    smeared[row + x] = count > 0 ? 1 : 0;
                }
            }

            // Vertical 1px dilation to bridge slight character baseline gaps
            const dilated = new Uint8Array(w * h);
            for (let y = 1; y < h - 1; y++) {
                const row = y * w;
                for (let x = 0; x < w; x++) {
                    dilated[row + x] = (smeared[row + x] || smeared[row - w + x] || smeared[row + w + x]) ? 1 : 0;
                }
            }

            // Connected-component labeling (BFS)
            const visited = new Uint8Array(w * h);
            const regions = [];
            const queue = new Int32Array(w * h);

            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    const start = y * w + x;
                    if (!dilated[start] || visited[start]) continue;

                    let qHead = 0, qTail = 0;
                    queue[qTail++] = start;
                    visited[start] = 1;

                    let minX = x, maxX = x, minY = y, maxY = y;
                    let pixelCount = 0;
                    let strokePixels = 0;

                    while (qHead < qTail) {
                        const idx = queue[qHead++];
                        const cy = Math.floor(idx / w);
                        const cx = idx - cy * w;
                        pixelCount++;
                        if (mask[idx]) strokePixels++;
                        if (cx < minX) minX = cx;
                        if (cx > maxX) maxX = cx;
                        if (cy < minY) minY = cy;
                        if (cy > maxY) maxY = cy;

                        const nbs = [idx - 1, idx + 1, idx - w, idx + w];
                        for (let k = 0; k < 4; k++) {
                            const nb = nbs[k];
                            if (nb >= 0 && nb < w * h && dilated[nb] && !visited[nb]) {
                                const nx = nb % w;
                                if (Math.abs(nx - cx) <= 1) {
                                    visited[nb] = 1;
                                    queue[qTail++] = nb;
                                }
                            }
                        }
                    }

                    const bw = maxX - minX + 1;
                    const bh = maxY - minY + 1;
                    if (bw < 10 || bh < 6) continue;
                    // Reject giant full-image background frames
                    if (bw > w * 0.92 && bh > h * 0.85) continue;

                    const area = bw * bh;
                    const fillDensity = strokePixels / Math.max(1, area);
                    if (fillDensity < 0.04 || fillDensity > 0.88) continue;

                    const ox = clamp(Math.floor((minX - 4) / scale), 0, origW - 1);
                    const oy = clamp(Math.floor((minY - 4) / scale), 0, origH - 1);
                    const ox1 = clamp(Math.ceil((maxX + 5) / scale), ox + 1, origW);
                    const oy1 = clamp(Math.ceil((maxY + 5) / scale), oy + 1, origH);

                    const aspect = Math.min(bw / bh, 12);
                    const attentionScore = Number(clamp(
                        0.45 + Math.min(0.35, fillDensity * 1.1) + Math.min(0.20, aspect * 0.04),
                        0, 1
                    ).toFixed(2));

                    regions.push({
                        x: ox,
                        y: oy,
                        width: ox1 - ox,
                        height: oy1 - oy,
                        attentionScore,
                        hasText: true
                    });
                }
            }

            // Sort by attentionScore & area, return top non-redundant regions
            regions.sort((a, b) => (b.attentionScore * Math.log2(b.width * b.height + 2)) - (a.attentionScore * Math.log2(a.width * a.height + 2)));
            return {
                mapWidth: w,
                mapHeight: h,
                regions: regions.slice(0, maxRegions)
            };
        },

        cropImageData(imgData, region) {
            const { width: srcW, height: srcH, data: src } = imgData;
            const x0 = clamp(Math.floor(region.x), 0, srcW - 1);
            const y0 = clamp(Math.floor(region.y), 0, srcH - 1);
            const cw = clamp(Math.ceil(region.width), 1, srcW - x0);
            const ch = clamp(Math.ceil(region.height), 1, srcH - y0);
            const out = new Uint8ClampedArray(cw * ch * 4);
            for (let y = 0; y < ch; y++) {
                const srcStart = ((y0 + y) * srcW + x0) * 4;
                const dstStart = y * cw * 4;
                out.set(src.subarray(srcStart, srcStart + cw * 4), dstStart);
            }
            return { width: cw, height: ch, data: out };
        }
    };

    // =========================================================================
    // 5. COLOR & CONTRAST ANALYSIS ENGINE
    // =========================================================================
    const ColorAnalyzer = {
        rgbToHex(r, g, b) {
            const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
            return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
        },

        relativeLuminance(r, g, b) {
            const srgb = [r, g, b].map((v) => {
                const c = v / 255;
                return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
        },

        contrastRatio(rgb1, rgb2) {
            const l1 = this.relativeLuminance(rgb1.r, rgb1.g, rgb1.b);
            const l2 = this.relativeLuminance(rgb2.r, rgb2.g, rgb2.b);
            const lighter = Math.max(l1, l2);
            const darker = Math.min(l1, l2);
            return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
        },

        classifyColor(r, g, b) {
            const rn = r / 255, gn = g / 255, bn = b / 255;
            const max = Math.max(rn, gn, bn);
            const min = Math.min(rn, gn, bn);
            const l = (max + min) / 2;
            const d = max - min;
            const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
            let h = 0;
            if (d !== 0) {
                if (max === rn) h = ((gn - bn) / d) % 6;
                else if (max === gn) h = (bn - rn) / d + 2;
                else h = (rn - gn) / d + 4;
                h = Math.round(h * 60);
                if (h < 0) h += 360;
            }

            if (l <= 0.12) return "Black";
            if (l >= 0.90 && s < 0.18) return "White";
            if (s < 0.15) {
                if (l < 0.35) return "Dark Gray";
                if (l < 0.68) return "Gray";
                return "Light Gray";
            }

            let hueName = "Red";
            if (h >= 15 && h < 42) hueName = l < 0.38 ? "Brown" : "Orange";
            else if (h >= 42 && h < 68) hueName = "Yellow";
            else if (h >= 68 && h < 165) hueName = "Green";
            else if (h >= 165 && h < 195) hueName = "Cyan";
            else if (h >= 195 && h < 255) hueName = "Blue";
            else if (h >= 255 && h < 295) hueName = "Purple";
            else if (h >= 295 && h < 340) hueName = "Magenta";

            if (l < 0.30) return `Dark ${hueName}`;
            if (l > 0.72) return `Light ${hueName}`;
            return hueName;
        },

        formatColor(r, g, b) {
            const rr = clamp(Math.round(r), 0, 255);
            const gg = clamp(Math.round(g), 0, 255);
            const bb = clamp(Math.round(b), 0, 255);
            return {
                r: rr,
                g: gg,
                b: bb,
                rgb: `rgb(${rr}, ${gg}, ${bb})`,
                hex: this.rgbToHex(rr, gg, bb),
                name: this.classifyColor(rr, gg, bb)
            };
        },

        /**
         * Analyze global foreground (text) and background colors, multi-color buckets,
         * and WCAG contrast ratio.
         */
        analyzeImageColors(imgData, characters = []) {
            const { width, height, data } = imgData;
            const gray = ImageProcessor.toGrayscale(imgData, "luminance");
            const diag = ImageProcessor.analyzeQuality(gray, width, height);
            const { binary } = ImageProcessor.otsuThreshold(gray);

            // Determine which binary polarity (0 or 255) represents text
            // Compare pixel counts & border pixels
            let border0 = 0, border255 = 0;
            for (let x = 0; x < width; x++) {
                if (binary[x] === 0) border0++; else border255++;
                if (binary[(height - 1) * width + x] === 0) border0++; else border255++;
            }
            const textIs0 = border255 >= border0;

            const fgBuckets = new Map();
            let fgR = 0, fgG = 0, fgB = 0, fgCount = 0;
            let bgR = 0, bgG = 0, bgB = 0, bgCount = 0;

            // Sample pixels (focus on character bboxes if available for high precision)
            const useBoxes = characters && characters.length > 0;
            if (useBoxes) {
                for (const ch of characters) {
                    const x0 = clamp(Math.floor(ch.x), 0, width - 1);
                    const y0 = clamp(Math.floor(ch.y), 0, height - 1);
                    const x1 = clamp(Math.ceil(ch.x + ch.width), 0, width);
                    const y1 = clamp(Math.ceil(ch.y + ch.height), 0, height);
                    for (let y = y0; y < y1; y++) {
                        for (let x = x0; x < x1; x++) {
                            const idx = y * width + x;
                            const isFg = textIs0 ? (binary[idx] === 0) : (binary[idx] === 255);
                            const p = idx * 4;
                            if (isFg) {
                                fgR += data[p]; fgG += data[p + 1]; fgB += data[p + 2]; fgCount++;
                                const key = `${data[p] >> 5},${data[p + 1] >> 5},${data[p + 2] >> 5}`;
                                const bucket = fgBuckets.get(key) || { r: 0, g: 0, b: 0, count: 0 };
                                bucket.r += data[p]; bucket.g += data[p + 1]; bucket.b += data[p + 2]; bucket.count++;
                                fgBuckets.set(key, bucket);
                            } else {
                                bgR += data[p]; bgG += data[p + 1]; bgB += data[p + 2]; bgCount++;
                            }
                        }
                    }
                }
            }

            // Fallback or supplement background from full image
            if (fgCount === 0 || bgCount === 0) {
                const step = Math.max(1, Math.floor((width * height) / 25000));
                for (let i = 0; i < width * height; i += step) {
                    const isFg = textIs0 ? (binary[i] === 0) : (binary[i] === 255);
                    const p = i * 4;
                    if (isFg) {
                        fgR += data[p]; fgG += data[p + 1]; fgB += data[p + 2]; fgCount++;
                        const key = `${data[p] >> 5},${data[p + 1] >> 5},${data[p + 2] >> 5}`;
                        const bucket = fgBuckets.get(key) || { r: 0, g: 0, b: 0, count: 0 };
                        bucket.r += data[p]; bucket.g += data[p + 1]; bucket.b += data[p + 2]; bucket.count++;
                        fgBuckets.set(key, bucket);
                    } else {
                        bgR += data[p]; bgG += data[p + 1]; bgB += data[p + 2]; bgCount++;
                    }
                }
            }

            const textColor = fgCount > 0
                ? this.formatColor(fgR / fgCount, fgG / fgCount, fgB / fgCount)
                : this.formatColor(0, 0, 0);
            const backgroundColor = bgCount > 0
                ? this.formatColor(bgR / bgCount, bgG / bgCount, bgB / bgCount)
                : this.formatColor(255, 255, 255);

            const contrast = this.contrastRatio(textColor, backgroundColor);
            const textLum = this.relativeLuminance(textColor.r, textColor.g, textColor.b);
            const bgLum = this.relativeLuminance(backgroundColor.r, backgroundColor.g, backgroundColor.b);

            let polarity = "colored-on-colored";
            if (textLum < 0.25 && bgLum > 0.65) polarity = "dark-on-light";
            else if (textLum > 0.65 && bgLum < 0.25) polarity = "light-on-dark";
            else if (textLum < bgLum) polarity = "darker-text-on-lighter-bg";
            else polarity = "lighter-text-on-darker-bg";

            let wcagLevel = "Low Contrast";
            if (contrast >= 7) wcagLevel = "AAA";
            else if (contrast >= 4.5) wcagLevel = "AA";
            else if (contrast >= 3) wcagLevel = "AA Large";

            // Extract multiple dominant text colors
            const totalFg = Math.max(1, fgCount);
            const textColors = Array.from(fgBuckets.values())
                .sort((a, b) => b.count - a.count)
                .slice(0, 5)
                .filter((b) => b.count / totalFg >= 0.06)
                .map((b) => ({
                    ...this.formatColor(b.r / b.count, b.g / b.count, b.b / b.count),
                    percentage: Number(((b.count / totalFg) * 100).toFixed(1))
                }));

            return {
                textColor,
                backgroundColor,
                textColors: textColors.length ? textColors : [{ ...textColor, percentage: 100 }],
                contrastRatio: contrast,
                wcagLevel,
                polarity,
                isDarkBackground: diag.isDarkBackground
            };
        },

        /**
         * Estimate text & background colors for a single character bounding box.
         */
        analyzeBoxColors(imgData, bbox) {
            const { width, height, data } = imgData;
            const x0 = clamp(Math.floor(bbox.x), 0, width - 1);
            const y0 = clamp(Math.floor(bbox.y), 0, height - 1);
            const x1 = clamp(Math.ceil(bbox.x + bbox.width), x0 + 1, width);
            const y1 = clamp(Math.ceil(bbox.y + bbox.height), y0 + 1, height);

            // Sample outer 1px border of bbox (expanded by 2px) as local background reference
            let bgR = 0, bgG = 0, bgB = 0, bgN = 0;
            const bx0 = Math.max(0, x0 - 2), by0 = Math.max(0, y0 - 2);
            const bx1 = Math.min(width - 1, x1 + 1), by1 = Math.min(height - 1, y1 + 1);
            for (let x = bx0; x <= bx1; x++) {
                let p = (by0 * width + x) * 4;
                bgR += data[p]; bgG += data[p + 1]; bgB += data[p + 2]; bgN++;
                p = (by1 * width + x) * 4;
                bgR += data[p]; bgG += data[p + 1]; bgB += data[p + 2]; bgN++;
            }
            const estBg = bgN > 0 ? [bgR / bgN, bgG / bgN, bgB / bgN] : [255, 255, 255];

            // Pixels inside box furthest in color distance from estBg are foreground text
            let fgR = 0, fgG = 0, fgB = 0, fgN = 0;
            let inBgR = 0, inBgG = 0, inBgB = 0, inBgN = 0;
            for (let y = y0; y < y1; y++) {
                for (let x = x0; x < x1; x++) {
                    const p = (y * width + x) * 4;
                    const dist =
                        Math.abs(data[p] - estBg[0]) +
                        Math.abs(data[p + 1] - estBg[1]) +
                        Math.abs(data[p + 2] - estBg[2]);
                    if (dist > 60) {
                        fgR += data[p]; fgG += data[p + 1]; fgB += data[p + 2]; fgN++;
                    } else {
                        inBgR += data[p]; inBgG += data[p + 1]; inBgB += data[p + 2]; inBgN++;
                    }
                }
            }

            const textColor = fgN > 0
                ? this.formatColor(fgR / fgN, fgG / fgN, fgB / fgN)
                : this.formatColor(data[(y0 * width + x0) * 4], data[(y0 * width + x0) * 4 + 1], data[(y0 * width + x0) * 4 + 2]);
            const backgroundColor = inBgN > 0
                ? this.formatColor(inBgR / inBgN, inBgG / inBgN, inBgB / inBgN)
                : this.formatColor(estBg[0], estBg[1], estBg[2]);

            return { textColor, backgroundColor };
        }
    };

    // =========================================================================
    // 6. OCR ACCURACY, VALIDATION & CONSERVATIVE TEXT CORRECTION
    // =========================================================================
    const TextCorrector = {
        /**
         * Compute Levenshtein edit distance between two short strings.
         */
        editDistance(a, b) {
            const m = a.length, n = b.length;
            if (Math.abs(m - n) > 2) return 3;
            const dp = Array.from({ length: m + 1 }, (_, i) => i);
            for (let j = 1; j <= n; j++) {
                let prev = dp[0];
                dp[0] = j;
                for (let i = 1; i <= m; i++) {
                    const temp = dp[i];
                    dp[i] = a[i - 1] === b[j - 1]
                        ? prev
                        : 1 + Math.min(prev, dp[i], dp[i - 1]);
                    prev = temp;
                }
            }
            return dp[m];
        },

        isPureNumberOrCode(token) {
            // Protect pure numbers, currency, percentages, and mixed alphanumeric codes/serials
            if (/^[\d.,:/+\-*%$€£¥#@=()[\]{}]+$/.test(token)) return true;
            // Mixed codes with multiple digits or uppercase-digit patterns like "A1B2", "v2.4", "ID42"
            const digits = (token.match(/\d/g) || []).length;
            const uppers = (token.match(/[A-Z]/g) || []).length;
            if (digits >= 2 && uppers >= 1) return true;
            if (digits >= 1 && token.length <= 3 && !/^[a-z]{2,}\d$/i.test(token)) return true;
            return false;
        },

        /**
         * Attempt safe, dictionary-backed OCR error correction on a word token.
         * Never converts numbers into letters or letters into numbers unless
         * the token is clearly a corrupted English word whose corrected form
         * exists in the English dictionary.
         */
        correctWord(rawWord) {
            const match = rawWord.match(/^([^A-Za-z0-9]*)([A-Za-z0-9]+)([^A-Za-z0-9]*)$/);
            if (!match) return { corrected: rawWord, changed: false, reason: null };

            const [, prefix, core, suffix] = match;
            if (this.isPureNumberOrCode(core)) {
                return { corrected: rawWord, changed: false, reason: null };
            }

            const lower = core.toLowerCase();
            if (ENGLISH_DICTIONARY.has(lower)) {
                return { corrected: rawWord, changed: false, reason: null };
            }

            // 1. Common OCR visual glyph substitutions inside alphabetic words
            const glyphSubstitutions = [
                ["rn", "m"],
                ["vv", "w"],
                ["cl", "d"],
                ["0", "o"],
                ["1", "l"],
                ["3", "e"],
                ["4", "a"],
                ["5", "s"],
                ["8", "b"],
                ["|", "l"]
            ];

            // Only apply digit->letter if the token has >= 2 letters already
            const letterCount = (core.match(/[A-Za-z]/g) || []).length;
            if (letterCount >= 2) {
                for (const [findStr, rep] of glyphSubstitutions) {
                    if (!lower.includes(findStr)) continue;
                    // Try global replacement first, then individual occurrence replacements
                    const candidates = [lower.split(findStr).join(rep)];
                    let idx = lower.indexOf(findStr);
                    while (idx !== -1) {
                        candidates.push(lower.slice(0, idx) + rep + lower.slice(idx + findStr.length));
                        idx = lower.indexOf(findStr, idx + 1);
                    }
                    for (const candidate of candidates) {
                        if (ENGLISH_DICTIONARY.has(candidate)) {
                            const cased = this.preserveCase(core, candidate);
                            return {
                                corrected: prefix + cased + suffix,
                                changed: true,
                                reason: `glyph-repair (${core} -> ${cased})`
                            };
                        }
                    }
                }
            }

            // 2. Edit-distance-1 English dictionary match for purely alphabetic tokens >= 4 chars
            if (/^[A-Za-z]{4,}$/.test(core)) {
                let bestMatch = null;
                for (const dictWord of ENGLISH_DICTIONARY) {
                    if (Math.abs(dictWord.length - lower.length) > 1) continue;
                    if (dictWord[0] !== lower[0] && dictWord[dictWord.length - 1] !== lower[lower.length - 1]) continue;
                    if (this.editDistance(lower, dictWord) === 1) {
                        bestMatch = dictWord;
                        break;
                    }
                }
                if (bestMatch) {
                    const cased = this.preserveCase(core, bestMatch);
                    return {
                        corrected: prefix + cased + suffix,
                        changed: true,
                        reason: `dictionary-spell (${core} -> ${cased})`
                    };
                }
            }

            return { corrected: rawWord, changed: false, reason: null };
        },

        preserveCase(original, replacement) {
            if (original === original.toUpperCase()) return replacement.toUpperCase();
            if (original[0] === original[0].toUpperCase()) {
                return replacement[0].toUpperCase() + replacement.slice(1);
            }
            return replacement;
        },

        /**
         * Process full OCR text, returning correctedText, corrections list,
         * and English language validation stats.
         */
        process(rawText, enableCorrection = true) {
            if (!rawText || !rawText.trim()) {
                return {
                    originalText: rawText || "",
                    correctedText: rawText || "",
                    corrections: [],
                    validation: {
                        wordCount: 0,
                        dictionaryMatches: 0,
                        englishScore: 0,
                        alphanumericCount: 0,
                        symbolCount: 0
                    }
                };
            }

            const corrections = [];
            const lines = rawText.split(/\r?\n/);
            let totalAlphaWords = 0;
            let dictMatches = 0;

            const correctedLines = lines.map((line, lineIdx) => {
                // Split preserving whitespace tokens
                const tokens = line.split(/(\s+)/);
                return tokens.map((tok) => {
                    if (!tok || /^\s+$/.test(tok)) return tok;

                    const cleanAlpha = tok.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "").toLowerCase();
                    if (cleanAlpha.length >= 2 && /^[a-z]+$/.test(cleanAlpha)) {
                        totalAlphaWords++;
                        if (ENGLISH_DICTIONARY.has(cleanAlpha)) dictMatches++;
                    }

                    if (!enableCorrection) return tok;
                    const res = this.correctWord(tok);
                    if (res.changed) {
                        corrections.push({
                            line: lineIdx + 1,
                            original: tok,
                            corrected: res.corrected,
                            reason: res.reason
                        });
                    }
                    return res.corrected;
                }).join("");
            });

            const correctedText = correctedLines.join("\n").trim();
            const alphanumericCount = (rawText.match(/[A-Za-z0-9]/g) || []).length;
            const symbolCount = (rawText.match(/[^A-Za-z0-9\s]/g) || []).length;

            return {
                originalText: rawText.trim(),
                correctedText,
                corrections,
                validation: {
                    wordCount: rawText.trim().split(/\s+/).filter(Boolean).length,
                    alphabeticWords: totalAlphaWords,
                    dictionaryMatches: dictMatches,
                    englishScore: totalAlphaWords > 0
                        ? Number(((dictMatches / totalAlphaWords) * 100).toFixed(1))
                        : 100,
                    alphanumericCount,
                    symbolCount
                }
            };
        }
    };

    // =========================================================================
    // 7. TESSERACT.JS ENGINE & MULTI-PASS ORCHESTRATOR
    // =========================================================================
    let _worker = null;
    let _workerLang = null;
    let _tesseractPromise = null;

    async function ensureTesseract() {
        if (typeof globalThis !== "undefined" && globalThis.Tesseract) {
            return globalThis.Tesseract;
        }
        if (typeof window !== "undefined" && window.Tesseract) {
            return window.Tesseract;
        }
        if (_tesseractPromise) return _tesseractPromise;

        _tesseractPromise = (async () => {
            if (typeof document === "undefined") {
                throw new Error("Tesseract.js is not loaded. Include tesseract.min.js before calling OCR.scan().");
            }
            for (const url of TESSERACT_CDN_URLS) {
                try {
                    await new Promise((resolve, reject) => {
                        const script = document.createElement("script");
                        script.src = url;
                        script.async = true;
                        script.onload = resolve;
                        script.onerror = () => reject(new Error(`Failed to load ${url}`));
                        document.head.appendChild(script);
                    });
                    if (window.Tesseract) return window.Tesseract;
                } catch (_) {
                    // Try next CDN
                }
            }
            throw new Error("Could not load Tesseract.js from CDN. Check internet connection or load tesseract.min.js manually.");
        })();

        return _tesseractPromise;
    }

    async function getWorker(language, onProgress) {
        const Tesseract = await ensureTesseract();
        if (_worker && _workerLang === language) {
            return _worker;
        }
        if (_worker) {
            await terminateWorker();
        }
        emitProgress(onProgress, "init", 12, `Initializing OCR engine (${language})...`);
        _worker = await Tesseract.createWorker(language, 1, {
            logger: (m) => {
                if (m.status === "recognizing text" && typeof m.progress === "number") {
                    emitProgress(onProgress, "recognizing", 25 + m.progress * 60, `Recognizing text (${Math.round(m.progress * 100)}%)...`);
                }
            }
        });
        _workerLang = language;
        return _worker;
    }

    async function terminateWorker() {
        if (_worker) {
            try {
                await _worker.terminate();
            } catch (_) {
                // Ignore
            }
            _worker = null;
            _workerLang = null;
        }
    }

    /**
     * Extract characters, words, lines, and blocks from Tesseract output,
     * mapping coordinates back to the original image dimensions.
     */
    function extractHierarchy(tessData, variant, origW, origH, origImageData, detectCharacters, detectColors) {
        const scale = variant.scaleFactor || 1;
        const pad = variant.pad || 0;
        const ox = variant.offsetX || 0;
        const oy = variant.offsetY || 0;

        const mapBox = (bbox) => {
            if (!bbox) return { x0: 0, y0: 0, x1: 0, y1: 0, x: 0, y: 0, width: 0, height: 0 };
            const x0 = clamp(Math.round((bbox.x0 - pad - ox) / scale), 0, origW);
            const y0 = clamp(Math.round((bbox.y0 - pad - oy) / scale), 0, origH);
            const x1 = clamp(Math.round((bbox.x1 - pad - ox) / scale), x0, origW);
            const y1 = clamp(Math.round((bbox.y1 - pad - oy) / scale), y0, origH);
            return {
                x0, y0, x1, y1,
                x: x0,
                y: y0,
                width: Math.max(1, x1 - x0),
                height: Math.max(1, y1 - y0)
            };
        };

        const characters = [];
        const words = [];
        const lines = [];
        const blocks = [];

        const rawBlocks = tessData.blocks || [];
        for (const blk of rawBlocks) {
            const bBox = mapBox(blk.bbox);
            blocks.push({
                text: (blk.text || "").trim(),
                confidence: Number((blk.confidence || 0).toFixed(2)),
                bbox: { x0: bBox.x0, y0: bBox.y0, x1: bBox.x1, y1: bBox.y1 },
                x: bBox.x, y: bBox.y, width: bBox.width, height: bBox.height
            });

            for (const para of (blk.paragraphs || [])) {
                for (const ln of (para.lines || [])) {
                    const lBox = mapBox(ln.bbox);
                    lines.push({
                        text: (ln.text || "").trim(),
                        confidence: Number((ln.confidence || 0).toFixed(2)),
                        bbox: { x0: lBox.x0, y0: lBox.y0, x1: lBox.x1, y1: lBox.y1 },
                        x: lBox.x, y: lBox.y, width: lBox.width, height: lBox.height
                    });

                    for (const wd of (ln.words || [])) {
                        const wBox = mapBox(wd.bbox);
                        words.push({
                            text: wd.text || "",
                            confidence: Number((wd.confidence || 0).toFixed(2)),
                            bbox: { x0: wBox.x0, y0: wBox.y0, x1: wBox.x1, y1: wBox.y1 },
                            x: wBox.x, y: wBox.y, width: wBox.width, height: wBox.height
                        });

                        if (detectCharacters) {
                            for (const sym of (wd.symbols || [])) {
                                if (!sym.text) continue;
                                const cBox = mapBox(sym.bbox);
                                let boxColors = { textColor: null, backgroundColor: null };
                                if (detectColors) {
                                    boxColors = ColorAnalyzer.analyzeBoxColors(origImageData, cBox);
                                }
                                characters.push({
                                    char: sym.text,
                                    confidence: Number((sym.confidence || 0).toFixed(2)),
                                    bbox: { x0: cBox.x0, y0: cBox.y0, x1: cBox.x1, y1: cBox.y1 },
                                    x: cBox.x,
                                    y: cBox.y,
                                    width: cBox.width,
                                    height: cBox.height,
                                    textColor: boxColors.textColor,
                                    backgroundColor: boxColors.backgroundColor
                                });
                            }
                        }
                    }
                }
            }
        }

        // Fallback if blocks weren't populated but flat arrays exist
        if (words.length === 0 && Array.isArray(tessData.words)) {
            for (const wd of tessData.words) {
                const wBox = mapBox(wd.bbox);
                words.push({
                    text: wd.text || "",
                    confidence: Number((wd.confidence || 0).toFixed(2)),
                    bbox: { x0: wBox.x0, y0: wBox.y0, x1: wBox.x1, y1: wBox.y1 },
                    x: wBox.x, y: wBox.y, width: wBox.width, height: wBox.height
                });
            }
        }
        if (detectCharacters && characters.length === 0 && Array.isArray(tessData.symbols)) {
            for (const sym of tessData.symbols) {
                if (!sym.text) continue;
                const cBox = mapBox(sym.bbox);
                const boxColors = detectColors
                    ? ColorAnalyzer.analyzeBoxColors(origImageData, cBox)
                    : { textColor: null, backgroundColor: null };
                characters.push({
                    char: sym.text,
                    confidence: Number((sym.confidence || 0).toFixed(2)),
                    bbox: { x0: cBox.x0, y0: cBox.y0, x1: cBox.x1, y1: cBox.y1 },
                    x: cBox.x, y: cBox.y, width: cBox.width, height: cBox.height,
                    textColor: boxColors.textColor,
                    backgroundColor: boxColors.backgroundColor
                });
            }
        }

        return { characters, words, lines, blocks };
    }

    /**
     * Score an OCR pass to select the most reliable output among multiple preprocessed candidates.
     */
    function scorePassResult(text, confidence, words, validation) {
        const clean = (text || "").trim();
        if (!clean) return 0;
        const validWords = (words || []).filter((w) => (w.confidence || 0) >= 35 && /[A-Za-z0-9]/.test(w.text || ""));
        const printableCount = validWords.reduce((acc, w) => acc + (w.text || "").length, 0) ||
            (clean.match(/[A-Za-z0-9.,!?;:'"()\-+*/=%$€£@#&_<>[\]{}]/g) || []).length;
        const gibberishPenalty = (clean.match(/[^\x20-\x7E\n\r\t]/g) || []).length * 4;
        const meanWordConf = validWords.length
            ? validWords.reduce((acc, w) => acc + (w.confidence || 0), 0) / validWords.length
            : confidence;

        const lenBonus = Math.min(35, Math.sqrt(printableCount) * 3.0);
        const dictBonus = (validation.englishScore || 0) * 0.25;
        return Number((meanWordConf * 0.68 + lenBonus + dictBonus - gibberishPenalty).toFixed(2));
    }

    function boxesOverlap(a, b) {
        const x0 = Math.max(a.x, b.x);
        const y0 = Math.max(a.y, b.y);
        const x1 = Math.min(a.x + a.width, b.x + b.width);
        const y1 = Math.min(a.y + a.height, b.y + b.height);
        if (x1 <= x0 || y1 <= y0) return false;
        const inter = (x1 - x0) * (y1 - y0);
        const minArea = Math.max(1, Math.min(a.width * a.height, b.width * b.height));
        return (inter / minArea) >= 0.25;
    }

    // =========================================================================
    // 8. PUBLIC API: OCR.scan(image, options)
    // =========================================================================
    async function scan(image, userOptions = {}) {
        const startTime = (typeof performance !== "undefined" ? performance.now() : Date.now());
        const options = { ...DEFAULT_OPTIONS, ...userOptions };
        const onProgress = options.onProgress;

        emitProgress(onProgress, "loading", 5, "Loading image...");
        const loaded = await loadImageInput(image);
        const { imageData: origImageData, width: origW, height: origH, sourceType } = loaded;

        emitProgress(onProgress, "preprocessing", 15, "Analyzing image quality & preprocessing...");
        const { diagnostics, candidates } = await ImageProcessor.buildCandidates(origImageData, options);

        const worker = await getWorker(options.language, onProgress);

        const passSummaries = [];
        let bestPass = null;
        let bestScore = -1;

        for (let i = 0; i < candidates.length; i++) {
            const variant = candidates[i];
            const basePct = 25 + Math.round((i / candidates.length) * 60);
            emitProgress(
                onProgress,
                "recognizing",
                basePct,
                `Running OCR pass ${i + 1}/${candidates.length} (${variant.name})...`
            );

            await worker.setParameters({
                tessedit_pageseg_mode: variant.psm,
                preserve_interword_spaces: "1",
                ...options.tesseractOptions
            });

            const canvas = imageDataToCanvas(variant.imageData);
            let recognizeResult;
            try {
                recognizeResult = await worker.recognize(canvas, {}, { text: true, blocks: true });
            } finally {
                releaseCanvas(canvas);
            }

            const data = recognizeResult.data || {};
            const rawText = (data.text || "").trim();
            const rawConfidence = Number((data.confidence || 0).toFixed(2));
            const textProc = TextCorrector.process(rawText, options.correctText);
            const hierarchy = extractHierarchy(
                data,
                variant,
                origW,
                origH,
                origImageData,
                options.detectCharacters,
                options.detectColors
            );

            const passScore = scorePassResult(rawText, rawConfidence, hierarchy.words, textProc.validation);
            const summary = {
                passIndex: i + 1,
                method: variant.name,
                psm: variant.psm,
                confidence: rawConfidence,
                score: passScore,
                characterCount: hierarchy.characters.length,
                wordCount: hierarchy.words.length,
                textPreview: rawText.slice(0, 120)
            };
            passSummaries.push(summary);

            const passObj = {
                variant,
                rawText,
                confidence: rawConfidence,
                textProc,
                hierarchy,
                score: passScore
            };
            if (!options._allPasses) options._allPasses = [];
            options._allPasses.push(passObj);

            if (passScore > bestScore) {
                bestScore = passScore;
                bestPass = passObj;
            }
        }

        const minConf = typeof options.minConfidence === "number" ? options.minConfidence : 75;

        // Filter out low-confidence noise (< minConf) and giant graphic boxes from each pass
        const isGraphicNoiseBox = (box) => {
            const conf = box.confidence || 0;
            if (box.height > origH * 0.45 && conf < 85) return true;
            if ((box.width > origW * 0.28 || box.height > origH * 0.28) && conf < 75) return true;
            return false;
        };

        const filterHierarchyByConf = (passObj) => {
            const softWordFloor = Math.max(45, minConf - 22);
            const allWords = (passObj.hierarchy.words || []).filter((w) => {
                const t = (w.text || "").trim();
                if (!t || (w.confidence || 0) < softWordFloor) return false;
                if (isGraphicNoiseBox(w)) return false;
                return /[A-Za-z0-9]/.test(t);
            });
            const validLines = [];
            const keptWordSet = new Set();
            for (const ln of (passObj.hierarchy.lines || [])) {
                const lineWords = allWords.filter((w) => boxesOverlap(w, ln));
                if (lineWords.length > 0) {
                    const avgLineConf = lineWords.reduce((a, w) => a + w.confidence, 0) / lineWords.length;
                    // Keep full sentence if line average meets minConf; otherwise keep only words >= minConf
                    const chosenWords = avgLineConf >= minConf
                        ? lineWords
                        : lineWords.filter((w) => w.confidence >= minConf);
                    if (chosenWords.length > 0) {
                        const chosenAvg = chosenWords.reduce((a, w) => a + w.confidence, 0) / chosenWords.length;
                        const lineText = chosenWords.map((w) => w.text).join(" ").trim();
                        if (lineText && chosenAvg >= minConf) {
                            chosenWords.forEach((w) => keptWordSet.add(w));
                            const lx0 = Math.min(...chosenWords.map((w) => w.x));
                            const ly0 = Math.min(...chosenWords.map((w) => w.y));
                            const lx1 = Math.max(...chosenWords.map((w) => w.x + w.width));
                            const ly1 = Math.max(...chosenWords.map((w) => w.y + w.height));
                            validLines.push({
                                text: lineText,
                                confidence: Number(chosenAvg.toFixed(2)),
                                bbox: { x0: lx0, y0: ly0, x1: lx1, y1: ly1 },
                                x: lx0,
                                y: ly0,
                                width: Math.max(1, lx1 - lx0),
                                height: Math.max(1, ly1 - ly0)
                            });
                        }
                    }
                }
            }
            const validWords = Array.from(keptWordSet);
            const validChars = (passObj.hierarchy.characters || []).filter((c) =>
                (c.confidence || 0) >= Math.max(50, minConf - 15) &&
                !isGraphicNoiseBox(c) &&
                (validWords.length === 0 || validWords.some((w) => boxesOverlap(c, w)))
            );
            passObj.hierarchy.words = validWords;
            passObj.hierarchy.lines = validLines;
            passObj.hierarchy.characters = validChars;
            passObj.rawText = validLines.map((l) => l.text).join("\n").trim();
            passObj.confidence = validWords.length
                ? Number((validWords.reduce((a, w) => a + w.confidence, 0) / validWords.length).toFixed(2))
                : 0;
            passObj.textProc = TextCorrector.process(passObj.rawText, options.correctText);
        };

        if (options._allPasses) {
            options._allPasses.forEach(filterHierarchyByConf);
            // Re-pick bestPass based on filtered high-confidence output
            bestScore = -1;
            for (const p of options._allPasses) {
                const s = scorePassResult(p.rawText, p.confidence, p.hierarchy.words, p.textProc.validation);
                p.score = s;
                if (s > bestScore) {
                    bestScore = s;
                    bestPass = p;
                }
            }
        }

        // Dual-polarity merge: combine non-overlapping >= minConfidence lines from complementary passes
        // (e.g., white text on blue/purple/teal cards + black text on orange/white cards)
        if (bestPass && options.multiPass && options._allPasses) {
            const complementary = options._allPasses.filter((p) =>
                p !== bestPass &&
                p.hierarchy.lines.length > 0 &&
                (p.variant.name.includes("inverted") !== bestPass.variant.name.includes("inverted") ||
                 p.variant.name === "sparse-scene")
            );
            for (const comp of complementary) {
                const existingWords = bestPass.hierarchy.words || [];
                const extraLines = [];
                for (const ln of comp.hierarchy.lines) {
                    const cleanLn = (ln.text || "").trim();
                    if (cleanLn.length < 2 || ln.confidence < Math.max(minConf, 62)) continue;
                    if (!/[A-Za-z0-9]/.test(cleanLn)) continue;
                    const overlaps = existingWords.some((ew) => boxesOverlap(ln, ew));
                    if (!overlaps) {
                        extraLines.push(ln);
                    }
                }
                if (extraLines.length > 0) {
                    bestPass.hierarchy.lines = bestPass.hierarchy.lines.concat(extraLines);
                    const extraWords = (comp.hierarchy.words || []).filter((w) =>
                        extraLines.some((ln) => boxesOverlap(w, ln))
                    );
                    bestPass.hierarchy.words = bestPass.hierarchy.words.concat(extraWords);
                    const extraChars = (comp.hierarchy.characters || []).filter((c) =>
                        extraLines.some((ln) => boxesOverlap(c, ln))
                    );
                    bestPass.hierarchy.characters = bestPass.hierarchy.characters.concat(extraChars);
                }
            }
            // Sort lines top-to-bottom, left-to-right for clean reading order
            bestPass.hierarchy.lines.sort((a, b) => (Math.abs(a.y - b.y) > 14 ? a.y - b.y : a.x - b.x));
            bestPass.rawText = bestPass.hierarchy.lines.map((l) => l.text).join("\n").trim();
            bestPass.textProc = TextCorrector.process(bestPass.rawText, options.correctText);
            if (bestPass.hierarchy.words.length > 0) {
                bestPass.confidence = Number(
                    (bestPass.hierarchy.words.reduce((a, w) => a + w.confidence, 0) / bestPass.hierarchy.words.length).toFixed(2)
                );
            }
        }

        let attentionInfo = { mapWidth: origW, mapHeight: origH, regions: [], recoveredCount: 0 };
        if (options.attentionLayer && bestPass) {
            emitProgress(onProgress, "attention", 86, "Running Text Attention Layer on missed regions...");
            const attn = TextAttentionLayer.detectRegions(origImageData, 16);
            attentionInfo = { ...attn, recoveredCount: 0 };

            // Find high-attention regions that have ZERO existing high-confidence words
            const existingWords = bestPass.hierarchy.words || [];
            const missedRegions = attn.regions.filter((reg) => {
                if (reg.attentionScore < 0.52) return false;
                if (reg.width < 24 || reg.height < 14) return false;
                return !existingWords.some((w) => boxesOverlap(reg, w));
            }).slice(0, 6);

            for (const reg of missedRegions) {
                const rawCrop = TextAttentionLayer.cropImageData(origImageData, reg);
                const scaleUp = reg.height < 120 ? Math.min(3.0, 140 / Math.max(1, reg.height)) : 1.5;
                const upCrop = ImageProcessor.resize(rawCrop, rawCrop.width * scaleUp, rawCrop.height * scaleUp, "high");
                let gCrop = ImageProcessor.toGrayscale(upCrop, "max-contrast");
                const dCrop = ImageProcessor.analyzeQuality(gCrop, upCrop.width, upCrop.height);
                if (dCrop.isDarkBackground) gCrop = ImageProcessor.invertGray(gCrop);
                gCrop = ImageProcessor.clahe(gCrop, upCrop.width, upCrop.height, 4, 2.5);
                gCrop = ImageProcessor.unsharpMask(gCrop, upCrop.width, upCrop.height, 1.4, 1);
                const bCrop = ImageProcessor.adaptiveThreshold(gCrop, upCrop.width, upCrop.height, 0.08, 0.09);
                const padCrop = 14;
                const paddedCrop = ImageProcessor.addPadding(
                    ImageProcessor.grayToImageData(bCrop, upCrop.width, upCrop.height),
                    padCrop,
                    [255, 255, 255]
                );

                await worker.setParameters({
                    tessedit_pageseg_mode: reg.height < reg.width * 0.45 ? "7" : "6",
                    preserve_interword_spaces: "1",
                    ...options.tesseractOptions
                });

                const cropCanvas = imageDataToCanvas(paddedCrop);
                let cropRes;
                try {
                    cropRes = await worker.recognize(cropCanvas, {}, { text: true, blocks: true });
                } finally {
                    releaseCanvas(cropCanvas);
                }

                const cropData = cropRes.data || {};
                const cropVariant = {
                    name: "attention-roi",
                    scaleFactor: scaleUp,
                    pad: padCrop,
                    offsetX: -Math.round(reg.x * scaleUp),
                    offsetY: -Math.round(reg.y * scaleUp)
                };
                const cropHier = extractHierarchy(
                    cropData,
                    cropVariant,
                    origW,
                    origH,
                    origImageData,
                    options.detectCharacters,
                    options.detectColors
                );

                const goodWords = (cropHier.words || []).filter((w) =>
                    (w.confidence || 0) >= minConf && /[A-Za-z0-9]/.test(w.text || "")
                );
                if (goodWords.length > 0) {
                    const lineText = goodWords.map((w) => w.text).join(" ").trim();
                    const avgC = goodWords.reduce((a, w) => a + w.confidence, 0) / goodWords.length;
                    if (lineText && avgC >= minConf) {
                        attentionInfo.recoveredCount++;
                        bestPass.hierarchy.words = bestPass.hierarchy.words.concat(goodWords);
                        bestPass.hierarchy.lines.push({
                            text: lineText,
                            confidence: Number(avgC.toFixed(2)),
                            bbox: { x0: reg.x, y0: reg.y, x1: reg.x + reg.width, y1: reg.y + reg.height },
                            x: reg.x,
                            y: reg.y,
                            width: reg.width,
                            height: reg.height
                        });
                        const goodChars = (cropHier.characters || []).filter((c) => (c.confidence || 0) >= Math.max(50, minConf - 15));
                        bestPass.hierarchy.characters = bestPass.hierarchy.characters.concat(goodChars);
                    }
                }
            }

            if (attentionInfo.recoveredCount > 0) {
                bestPass.hierarchy.lines.sort((a, b) => (Math.abs(a.y - b.y) > 14 ? a.y - b.y : a.x - b.x));
                bestPass.rawText = bestPass.hierarchy.lines.map((l) => l.text).join("\n").trim();
                bestPass.textProc = TextCorrector.process(bestPass.rawText, options.correctText);
                if (bestPass.hierarchy.words.length > 0) {
                    bestPass.confidence = Number(
                        (bestPass.hierarchy.words.reduce((a, w) => a + w.confidence, 0) / bestPass.hierarchy.words.length).toFixed(2)
                    );
                }
            }
        }

        emitProgress(onProgress, "analyzing", 90, "Analyzing colors, contrast, and accuracy...");

        const chosen = bestPass || {
            variant: candidates[0],
            rawText: "",
            confidence: 0,
            textProc: TextCorrector.process("", false),
            hierarchy: { characters: [], words: [], lines: [], blocks: [] },
            score: 0
        };

        const colors = options.detectColors
            ? ColorAnalyzer.analyzeImageColors(origImageData, chosen.hierarchy.characters)
            : null;

        const preprocessedPreviewUrl = imageDataToDataURL(chosen.variant.imageData);
        const noTextDetected = !chosen.rawText || chosen.rawText.length === 0;
        const endTime = (typeof performance !== "undefined" ? performance.now() : Date.now());

        emitProgress(onProgress, "complete", 100, noTextDetected ? "No recognizable text found." : "OCR scan complete.");

        return {
            status: noTextDetected ? "no_text" : "ok",
            message: noTextDetected
                ? "No recognizable text could be detected in this image."
                : `Recognized ${chosen.hierarchy.characters.length || chosen.rawText.length} characters using "${chosen.variant.name}" pass.`,
            text: chosen.textProc.originalText,
            correctedText: chosen.textProc.correctedText,
            confidence: chosen.confidence,
            characters: chosen.hierarchy.characters,
            words: chosen.hierarchy.words,
            lines: chosen.hierarchy.lines,
            blocks: chosen.hierarchy.blocks,
            colors,
            corrections: chosen.textProc.corrections,
            validation: chosen.textProc.validation,
            preprocessing: {
                selectedMethod: chosen.variant.name,
                scaleFactor: chosen.variant.scaleFactor,
                deskewAngle: chosen.variant.skewAngle,
                diagnostics,
                previewDataUrl: preprocessedPreviewUrl
            },
            attention: attentionInfo,
            passes: passSummaries,
            imageInfo: {
                width: origW,
                height: origH,
                sourceType,
                fileName: loaded.fileName || null
            },
            timing: {
                totalMs: Math.round(endTime - startTime)
            }
        };
    }

    return {
        version: VERSION,
        author: "cpubyte.com",
        scan,
        terminate: terminateWorker,
        // Expose internal modules for unit testing, custom pipelines, and diagnostics
        ImageProcessor,
        TextAttentionLayer,
        ColorAnalyzer,
        TextCorrector,
        ENGLISH_DICTIONARY
    };
}));
