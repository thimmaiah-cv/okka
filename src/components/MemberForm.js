import React, { useState } from "react";
import { X } from "lucide-react";
import { slots, useAvatars } from "../avatars";
import "../styles/MemberForm.css";
import "../styles/Avatars.css";

const genders = {
  father: "Male",
  mother: "Female",
  son: "Male",
  daughter: "Female",
  brother: "Male",
  sister: "Female",
};
export default function MemberForm({
  onClose,
  onSave,
  title = "Add First Member",
  relationship = "",
  selectedMember = null,
  members = [],
}) {
  const fixed = genders[relationship] || "";
  const [gender, change] = useState(fixed),
    [avatarId, pick] = useState(""),
    [living, alive] = useState(true),
    [busy, lock] = useState(false),
    [warning, warn] = useState("");
  const { loading, images, error } = useAvatars();
  const choices = slots.filter(
    (id) =>
      images[id] &&
      (!["Male", "Female"].includes(gender) ||
        id.startsWith(gender.toLowerCase())),
  );
  const spouses = members.filter((p) =>
    selectedMember?.spouseIds?.includes(p.id),
  );
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const fullName = f.get("name").trim(),
      dateOfBirth = f.get("birth"),
      dateOfDeath = f.get("death") || "";
    if (!fullName) return warn("Enter a name.");
    if (dateOfDeath && dateOfBirth > dateOfDeath)
      return warn("Check the birth and death dates.");
    if (!choices.includes(avatarId))
      return warn("Choose an avatar before saving.");
    lock(true);
    warn("");
    try {
      await onSave(
        {
          fullName,
          gender,
          dateOfBirth,
          dateOfDeath,
          isAlive: living,
          photoURL: "",
          avatarId,
        },
        f.get("parent") || null,
      );
      onClose();
    } catch (e) {
      warn(e.message || "Unable to save member.");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="member-overlay">
      <div
        className="member-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="member-form-header">
          <h2>{title}</h2>
          <button
            className="member-close-btn"
            aria-label="Close"
            disabled={busy}
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        <form onSubmit={submit}>
          <label className="member-field">
            Full name
            <input name="name" required maxLength={100} />
          </label>
          <div className="member-row">
            <label className="member-field">
              Gender
              <select
                required
                disabled={!!fixed}
                value={gender}
                onChange={(e) => {
                  change(e.target.value);
                  pick("");
                  warn("");
                }}
              >
                <option value="">Choose…</option>
                {["Male", "Female"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label className="member-field">
              Date of birth
              <input type="date" name="birth" max={today} />
            </label>
          </div>
          {gender && (
            <fieldset className="av-pick">
              <legend>Choose an avatar</legend>
              {loading
                ? "Loading…"
                : error ||
                  (!choices.length ? (
                    "No avatars available yet. Upload them in Avatar library."
                  ) : (
                    <div className="av-grid">
                      {choices.map((id) => (
                        <label
                          key={id}
                          className={avatarId === id ? "av-new" : ""}
                        >
                          <input
                            type="radio"
                            name="avatar"
                            value={id}
                            checked={avatarId === id}
                            onChange={() => pick(id)}
                          />
                          <img src={images[id]} alt={id} />
                          {/* {avatarId === id ? "✓ Selected" : '\u00A0'} */}
                          {avatarId === id ? "✓ Selected" : id.slice(-1)}
                        </label>
                      ))}
                    </div>
                  ))}
            </fieldset>
          )}
          {["son", "daughter"].includes(relationship) && spouses.length > 0 && (
            <label className="member-field">
              Other parent
              <select name="parent">
                <option value="">Not specified</option>
                {spouses.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="member-checkbox">
            <input
              type="checkbox"
              checked={living}
              onChange={(e) => alive(e.target.checked)}
            />
            Currently living
          </label>
          {!living && (
            <label className="member-field">
              Date of death
              <input type="date" max={today} name="death" />
            </label>
          )}
          {warning && (
            <p className="member-error" role="alert">
              {warning}
            </p>
          )}
          <div className="member-form-actions">
            <button
              type="button"
              disabled={busy}
              className="member-cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>
            <button disabled={busy} className="member-save-btn">
              {busy ? "Saving…" : "Save Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
