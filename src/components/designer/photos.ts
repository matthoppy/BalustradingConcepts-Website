/** Photos from the customer. The enquiry takes one picture, so theirs go under the design on the same sheet. */

const W = 1400;
const MOST_HIGH = 1100;
const BAR = 56;

const load = (src: string) =>
  new Promise<HTMLImageElement | null>((done) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = src;
  });

/** A photo this device can open, turned the right way up by the browser, or null. */
export async function openPhoto(file: File): Promise<HTMLImageElement | null> {
  const url = URL.createObjectURL(file);
  const img = await load(url);
  if (!img) URL.revokeObjectURL(url);
  return img;
}

/** One JPEG as base64 with no prefix. With no photos it is the drawing as it came. */
export async function onOneSheet(drawing: string | null, photos: HTMLImageElement[]): Promise<string | null> {
  if (!photos.length) return drawing;
  const sheet = drawing ? await load(`data:image/jpeg;base64,${drawing}`) : null;
  const top = sheet ? Math.round((sheet.naturalHeight * W) / sheet.naturalWidth) : 0;
  const fits = photos.map((p) => Math.min(W / p.naturalWidth, MOST_HIGH / p.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = photos.reduce((h, p, i) => h + BAR + Math.round(p.naturalHeight * fits[i]), top);
  const c = canvas.getContext('2d');
  if (!c) return drawing;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, W, canvas.height);
  if (sheet) c.drawImage(sheet, 0, 0, W, top);
  let y = top;
  photos.forEach((p, i) => {
    const [w, h] = [p.naturalWidth * fits[i], Math.round(p.naturalHeight * fits[i])];
    c.fillStyle = '#26292c';
    c.font = '700 22px Arial, sans-serif';
    c.fillText(`Photo ${i + 1} from the customer`, 24, y + 36);
    c.drawImage(p, (W - w) / 2, y + BAR, w, h);
    y += BAR + h;
  });
  return canvas.toDataURL('image/jpeg', 0.84).split(',')[1] || drawing;
}
