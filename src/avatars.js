import { useState, useEffect } from "react";
import {
  Bytes,
  collection,
  doc,
  onSnapshot,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";

export const slots = ["male", "female"].flatMap((group) =>
  [1, 2, 3, 4, 5].map((n) => group + "-" + n),
);

export function useAvatars() {
  const [state, set] = useState({ images: {}, loading: true });
  useEffect(
    () =>
      onSnapshot(
        collection(db, "avatars"),
        (snapshot) => {
          const images = {};
          snapshot.forEach((item) => {
            const bytes = item.data().image;
            if (slots.includes(item.id) && bytes instanceof Bytes)
              images[item.id] = "data:image/png;base64," + bytes.toBase64();
          });
          set({ images, loading: false });
        },
        () =>
          set({
            images: {},
            loading: false,
            error: "Cannot read avatars. Check the Firestore rules and reload.",
          }),
      ),
    [],
  );
  return state;
}

export async function prepareImage(file) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  )
    throw Error("Choose a PNG, JPEG or WebP up to 5 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 192;
    const ratio = 192 / Math.max(bitmap.width, bitmap.height);
    const w = bitmap.width * ratio,
      h = bitmap.height * ratio;
    canvas
      .getContext("2d")
      .drawImage(bitmap, (192 - w) / 2, (192 - h) / 2, w, h);
    return canvas.toDataURL("image/png");
  } finally {
    bitmap.close();
  }
}
export async function uploadImages(pending) {
  const batch = writeBatch(db);
  for (const [id, url] of Object.entries(pending)) {
    if (!slots.includes(id)) throw Error("Unknown avatar");
    batch.set(doc(db, "avatars", id), {
      image: Bytes.fromBase64String(url.split(",")[1]),
    });
  }
  await batch.commit();
}
