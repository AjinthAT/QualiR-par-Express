import { createWorker } from 'tesseract.js';

/**
 * Preprocess image via HTML5 Canvas (downscale + high contrast grayscale)
 * to dramatically improve OCR speed and accuracy on mobile camera photos.
 */
export async function preprocessImage(imageSource) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const maxDim = 1600;
      let width = img.width;
      let height = img.height;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      ctx.drawImage(img, 0, 0, width, height);

      // Apply contrast & binarization enhancement
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        // Grayscale conversion
        const avg = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        // Contrast enhancement
        const contrastFactor = 1.3;
        const enhanced = Math.min(255, Math.max(0, (avg - 128) * contrastFactor + 128));
        
        data[i] = enhanced;     // R
        data[i + 1] = enhanced; // G
        data[i + 2] = enhanced; // B
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };

    img.onerror = () => resolve(imageSource); // Fallback to raw source

    if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else if (imageSource instanceof Blob || imageSource instanceof File) {
      img.src = URL.createObjectURL(imageSource);
    } else {
      resolve(imageSource);
    }
  });
}

/**
 * Clean up OCR text & extract candidates for Apple Serial Numbers
 */
export function extractAppleSerialCandidates(rawText) {
  if (!rawText) return { bestSN: '', candidates: [] };

  const candidatesSet = new Set();
  const upperText = rawText.toUpperCase();

  // 1. Search for explicit labels: "Serial No", "Serial Number", "S/N", "N° de série", "SERIAL"
  const labelRegexes = [
    /(?:SERIAL\s*(?:NO|NUMBER|N°|\()?|S\/N|N°\s*DE\s*SÉRIE)\s*[:\.\s\-]?\s*([A-Z0-9]{9,13})/gi,
    /(?:SERIAL)\s*[:\.\s\-]?\s*([A-Z0-9]{9,13})/gi
  ];

  for (const regex of labelRegexes) {
    let match;
    while ((match = regex.exec(upperText)) !== null) {
      if (match[1]) {
        const cleaned = sanitizeSerialString(match[1]);
        if (cleaned.length >= 10 && cleaned.length <= 12) {
          candidatesSet.add(cleaned);
        }
      }
    }
  }

  // 2. Known Apple Serial Number Prefixes (C02, F4G, C07, C17, C25, C1M, F5K, G0X, FVF, D10, W89, W80, FCG, DGK, C2V, etc.)
  const applePrefixRegex = /\b(C02|C07|C17|C25|C1M|F4G|F5K|G0X|G0Y|FVF|D10|W89|W80|FCG|DGK|C2V|FV|C0|F4|G0|W8)[A-Z0-9]{7,10}\b/gi;
  let prefixMatch;
  while ((prefixMatch = applePrefixRegex.exec(upperText)) !== null) {
    const cleaned = sanitizeSerialString(prefixMatch[0]);
    if (cleaned.length >= 10 && cleaned.length <= 12) {
      candidatesSet.add(cleaned);
    }
  }

  // 3. Fallback: Search for any standalone 10 to 12 alphanumeric token containing both letters and numbers
  const tokens = upperText.replace(/[^A-Z0-9\s]/g, ' ').split(/\s+/);
  for (const token of tokens) {
    const cleaned = sanitizeSerialString(token);
    if (cleaned.length >= 10 && cleaned.length <= 12) {
      if (/[A-Z]/.test(cleaned) && /[0-9]/.test(cleaned)) {
        candidatesSet.add(cleaned);
      }
    }
  }

  const candidates = Array.from(candidatesSet);
  const bestSN = candidates.length > 0 ? candidates[0] : '';

  return {
    bestSN,
    candidates
  };
}

/**
 * Fix common OCR mistakes in Mac serial numbers
 */
function sanitizeSerialString(str) {
  let s = str.toUpperCase().replace(/[^A-Z0-9]/g, '');

  // Fix CO2 -> C02 (Letter O in position 2 turned to Zero)
  if (s.startsWith('CO2')) {
    s = 'C02' + s.slice(3);
  } else if (s.startsWith('CO7')) {
    s = 'C07' + s.slice(3);
  }

  return s;
}

/**
 * Run optimized OCR on an image
 */
export async function runOcrOnImage(imageSource, onProgress = () => {}) {
  try {
    onProgress(0.1);

    // Preprocess image canvas first
    const processedImage = await preprocessImage(imageSource);
    onProgress(0.3);

    const worker = await createWorker('eng');
    
    // Enable full alphanumeric recognition so labels like 'Serial No.' are recognized
    await worker.setParameters({
      tessedit_char_whitelist: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-/()°# ',
    });

    onProgress(0.5);
    const { data: { text } } = await worker.recognize(processedImage);
    onProgress(0.9);

    await worker.terminate();
    onProgress(1.0);

    const { bestSN, candidates } = extractAppleSerialCandidates(text);

    return {
      rawText: text,
      detectedSN: bestSN,
      candidates: candidates
    };
  } catch (err) {
    console.error('OCR Processing Error:', err);
    return {
      rawText: '',
      detectedSN: '',
      candidates: [],
      error: err.message
    };
  }
}
