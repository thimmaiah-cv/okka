import React, { useState } from "react";
import { ImagePlus } from "lucide-react";
import { slots, useAvatars, prepareImage, uploadImages } from "../avatars";
import "../styles/Avatars.css";
export default function AvatarSetup() {
  const { images, error, loading } = useAvatars();
  const [pending, set] = useState({}),
    [busy, lock] = useState(false),
    [message, say] = useState("");
  const count = Object.keys(pending).length;
  async function choose(id, file) {
    if (!file) return;
    lock(true);
    say("");
    try {
      const url = await prepareImage(file);
      set((old) => ({ ...old, [id]: url }));
    } catch (e) {
      say(
        e.name === "InvalidStateError"
          ? "Cannot decode that image."
          : e.message,
      );
    } finally {
      lock(false);
    }
  }
  async function save(e) {
    e.preventDefault();
    if (!count || busy) return;
    if (
      Object.keys(pending).some((id) => images[id]) &&
      !window.confirm(
        "Replacing a saved avatar changes it for everyone using it. Continue?",
      )
    )
      return;
    lock(true);
    say("Saving…");
    try {
      await uploadImages(pending);
      set({});
      say("Avatars saved.");
    } catch {
      say("Save failed. Check your connection and admin permissions.");
    } finally {
      lock(false);
    }
  }
  return (
    <form className="av-setup" onSubmit={save}>
      <a href="/admin">← Dashboard</a>
      <h1>Avatar library</h1>
      <p>Choose a picture for each slot. PNG, JPEG or WebP up to 5 MB each.</p>
      {loading
        ? "Loading…"
        : error || (
            <>
              {["male", "female"].map((group) => (
                <fieldset key={group}>
                  <legend>{group === "male" ? "Male" : "Female"}</legend>
                  <div className="av-grid">
                    {slots
                      .filter((id) => id.startsWith(group))
                      .map((id) => {
                        const src = pending[id] || images[id];
                        return (
                          <label
                            key={id}
                            className={pending[id] ? "av-new" : ""}
                          >
                            <input
                              aria-label={id}
                              disabled={busy}
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => {
                                choose(id, e.target.files[0]);
                                e.target.value = "";
                              }}
                            />
                            {src ? (
                              <img src={src} alt={id} />
                            ) : (
                              <span>
                                <ImagePlus />
                              </span>
                            )}
                            {pending[id]
                              ? "Ready"
                              : images[id]
                                ? "Replace"
                                : "Choose"}{" "}
                            {id.slice(-1)}
                          </label>
                        );
                      })}
                  </div>
                </fieldset>
              ))}
              <p>
                {Object.keys(images).length} of 10 saved · {count} pending
              </p>
              <button
                type="button"
                disabled={!count || busy}
                onClick={() => {
                  set({});
                  say("");
                }}
              >
                Discard changes
              </button>
              <button disabled={busy || !count}>Save avatars</button>
            </>
          )}
      <p role="status">{message}</p>
    </form>
  );
}
