window.AnimalBoard = window.AnimalBoard || {};

(function (ns) {
  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  }

  function canvasRemoveWhiteBg(canvas, thresh = 240) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    function push(x, y) {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const idx = y * w + x;
      if (visited[idx]) return;
      const p = idx * 4;
      if (data[p] >= thresh && data[p + 1] >= thresh && data[p + 2] >= thresh) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }

    for (let x = 0; x < w; x++) {
      push(x, 0);
      push(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      push(0, y);
      push(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      const p = idx * 4;
      data[p + 3] = 0;
      const x = idx % w;
      const y = (idx - x) / w;
      push(x + 1, y);
      push(x - 1, y);
      push(x, y + 1);
      push(x, y - 1);
    }

    // Soften 1px bright border adjacent to transparent background
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        const nearBg =
          data[((y - 1) * w + x) * 4 + 3] === 0 ||
          data[((y + 1) * w + x) * 4 + 3] === 0 ||
          data[(y * w + x - 1) * 4 + 3] === 0 ||
          data[(y * w + x + 1) * 4 + 3] === 0;
        if (nearBg) {
          const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
          if (lum > 205) {
            data[p + 3] = Math.max(0, Math.round(((255 - lum) / 50) * 255));
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }

  async function processImageDataUrl(dataUrl, { removeWhite = true, maxSize = 420 } = {}) {
    if (dataUrl.startsWith('data:image/svg+xml')) return dataUrl;
    const img = await loadImageElement(dataUrl);
    const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    if (removeWhite) {
      canvasRemoveWhiteBg(canvas, 240);
    }
    const webp = canvas.toDataURL('image/webp', 0.86);
    if (webp.startsWith('data:image/webp')) return webp;
    return canvas.toDataURL('image/png');
  }

  async function splitGridSheet(dataUrl, rows, cols, removeWhite = true) {
    const img = await loadImageElement(dataUrl);
    const cellW = img.width / cols;
    const cellH = img.height / rows;
    const results = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const outSize = 360;
        const scale = Math.min(1, outSize / Math.max(cellW, cellH));
        const w = Math.max(1, Math.round(cellW * scale));
        const h = Math.max(1, Math.round(cellH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, c * cellW, r * cellH, cellW, cellH, 0, 0, w, h);
        if (removeWhite) {
          canvasRemoveWhiteBg(canvas, 240);
        }
        const webp = canvas.toDataURL('image/webp', 0.85);
        results.push(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/png'));
      }
    }
    return results;
  }

  async function generateAnimalImageWithGemini({ apiKey, model, nameTh, nameEn }) {
    const subject = nameEn ? `${nameEn} (${nameTh})` : nameTh;
    const prompt = `Create a cute, crisp 3D cartoon storybook illustration of a friendly ${subject}, centered, full body/object visible, isolated on a clean pure solid white (#FFFFFF) background with no text, no labels, no border, no watermark.`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE']
        }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API Error (${res.status}): ${errText.slice(0, 180)}`);
    }

    const json = await res.json();
    const parts = json?.candidates?.[0]?.content?.parts || [];
    const imgPart = parts.find((p) => p.inlineData && p.inlineData.data);
    if (!imgPart) {
      throw new Error('โมเดลไม่ได้ส่งรูปภาพกลับมา ลองเปลี่ยนชื่อหรือโมเดลดูครับ');
    }
    const rawUrl = `data:${imgPart.inlineData.mimeType || 'image/png'};base64,${imgPart.inlineData.data}`;
    return processImageDataUrl(rawUrl, { removeWhite: true, maxSize: 420 });
  }

  ns.imageTools = {
    fileToDataUrl,
    processImageDataUrl,
    splitGridSheet,
    generateAnimalImageWithGemini
  };
})(window.AnimalBoard);
