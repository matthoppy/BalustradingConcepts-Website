import { useId, useState } from "react";
import { readPhoto, type Photo } from "../lib/photos";
import { useStore } from "../lib/store";

export const MAX_PHOTOS = 4;

/** The photos added so far, small, each with a way to take it off. */
export function PhotoList() {
  const { photos, setPhotos } = useStore();
  if (!photos.length) return null;
  return (
    <ul className="thumbs">
      {photos.map((p) => (
        <li key={p.id}>
          <img src={p.url} alt={p.name} />
          <button type="button" onClick={() => setPhotos((all) => all.filter((x) => x.id !== p.id))} aria-label={`Remove ${p.name}`}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}

interface Props {
  label: string;
  plain?: boolean;
  /** Called with the new photos once they're open. */
  onAdded?: (photos: Photo[]) => void;
}

/** Opens the camera or the photo library. Hidden once there are enough photos. */
export function PhotoButton({ label, plain, onAdded }: Props) {
  const { photos, setPhotos } = useStore();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");
  const id = useId();

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    setOpening(true);
    try {
      const added = await Promise.all([...files].slice(0, MAX_PHOTOS - photos.length).map(readPhoto));
      setPhotos((p) => [...p, ...added].slice(0, MAX_PHOTOS));
      onAdded?.(added);
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn't open. Try another photo.");
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="photo-button" aria-live="polite">
      {photos.length < MAX_PHOTOS && (
        <>
          <input className="sr-only" id={id} type="file" accept="image/*" multiple onChange={(e) => void add(e.target.files).finally(() => (e.target.value = ""))} />
          <label className={plain ? "button button-plain" : "button"} htmlFor={id}>
            {opening ? "Opening…" : label}
          </label>
        </>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
