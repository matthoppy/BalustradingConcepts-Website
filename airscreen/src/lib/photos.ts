// Photos are shrunk on the phone before they go anywhere, and joined into one
// picture so the enquiry email carries a single attachment.

export interface Photo {
  id: string;
  name: string;
  url: string;
  width: number;
  height: number;
}

const MAX_SIDE = 1600;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file isn't a picture we can open."));
    img.src = url;
  });
}

export async function readPhoto(file: File): Promise<Photo> {
  const source = URL.createObjectURL(file);
  try {
    const img = await loadImage(source);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.round(img.naturalWidth * scale);
    const height = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
    return { id: crypto.randomUUID(), name: file.name, url: canvas.toDataURL("image/jpeg", 0.85), width, height };
  } finally {
    URL.revokeObjectURL(source);
  }
}

/** One JPEG with every photo under the next, ready for the enquiry. */
export async function joinPhotos(photos: Photo[]): Promise<{ filename: string; type: string; content: string } | null> {
  if (!photos.length) return null;
  let url = photos[0].url;
  if (photos.length > 1) {
    const width = 1200;
    const gap = 16;
    const heights = photos.map((p) => Math.round((p.height / p.width) * width));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = heights.reduce((sum, h) => sum + h, 0) + gap * (photos.length - 1);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    let y = 0;
    for (const [i, photo] of photos.entries()) {
      ctx.drawImage(await loadImage(photo.url), 0, y, width, heights[i]);
      y += heights[i] + gap;
    }
    url = canvas.toDataURL("image/jpeg", 0.8);
  }
  return { filename: "heat-pump-photos.jpg", type: "image/jpeg", content: url.slice(url.indexOf(",") + 1) };
}
