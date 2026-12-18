import React, { useState } from "react";

import { X, Save, UserPlus } from "lucide-react";

import "../styles/MemberForm.css";

const initialFormData = {
  fullName: "",
  gender: "",
  dateOfBirth: "",
  isAlive: true,
  dateOfDeath: "",
  photoURL: "",
  biography: "",
};

function MemberForm({
  onClose,
  onSave,
  title = "Add First Member",
  relationship = "",
  selectedMember = null,
  members = [],
}) {
  const genderMapping = {
    father: "Male",
    mother: "Female",
    son: "Male",
    daughter: "Female",
    brother: "Male",
    sister: "Female",
  };

  const fixedGender = genderMapping[relationship] || "";

  const [formData, setFormData] = useState({
    ...initialFormData,
    gender: fixedGender,
  });

  const [otherParentId, setOtherParentId] = useState("");

  const isChildRelationship =
    relationship === "son" || relationship === "daughter";

  const spouses = members.filter((member) =>
    selectedMember?.spouseIds?.includes(member.id),
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (!formData.fullName.trim()) {
      setError("Please enter the member's full name.");
      return;
    }

    if (!formData.gender) {
      setError("Please select a gender.");
      return;
    }

    if (
      !formData.isAlive &&
      formData.dateOfBirth &&
      formData.dateOfDeath &&
      formData.dateOfDeath < formData.dateOfBirth
    ) {
      setError("Date of death cannot be before date of birth.");
      return;
    }

    if (
      formData.photoURL.trim() &&
      !formData.photoURL.trim().startsWith("https://")
    ) {
      setError("Please enter a valid HTTPS photo URL.");
      return;
    }

    try {
      setSaving(true);

      await onSave(formData, otherParentId || null);

      onClose();
    } catch (error) {
      console.error("Error saving member:", error);

      setError(
        error.code === "permission-denied"
          ? "You do not have permission to save members."
          : error.code
            ? "Unable to save member. Please try again."
            : error.message,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="member-overlay">
      <div
        className="member-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-form-title"
      >
        <div className="member-form-header">
          <h2 id="member-form-title">
            <UserPlus size={24} />
            {title}
          </h2>

          <button
            type="button"
            className="member-close-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="member-error" role="alert">
              {error}
            </div>
          )}

          <div className="member-field">
            <label htmlFor="fullName">Full Name *</label>

            <input
              id="fullName"
              type="text"
              name="fullName"
              placeholder="Enter full name"
              value={formData.fullName}
              onChange={handleChange}
              maxLength={100}
              autoFocus
              required
            />
          </div>

          <div className="member-row">
            <div className="member-field">
              <label htmlFor="gender">Gender *</label>

              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                disabled={Boolean(fixedGender)}
                required
              >
                <option value="">Select gender</option>

                <option value="Male">Male</option>

                <option value="Female">Female</option>
              </select>
            </div>

            <div className="member-field">
              <label htmlFor="dateOfBirth">Date of Birth</label>

              <input
                id="dateOfBirth"
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                max={today}
              />
            </div>
          </div>

          {isChildRelationship && spouses.length > 0 && (
            <div className="member-field">
              <label htmlFor="otherParent">Other Parent</label>

              <select
                id="otherParent"
                value={otherParentId}
                onChange={(event) => setOtherParentId(event.target.value)}
              >
                <option value="">Unknown / Not specified</option>

                {spouses.map((spouse) => (
                  <option key={spouse.id} value={spouse.id}>
                    {spouse.fullName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="member-checkbox">
            <input
              id="isAlive"
              type="checkbox"
              name="isAlive"
              checked={formData.isAlive}
              onChange={handleChange}
            />

            <label htmlFor="isAlive">Currently living</label>
          </div>

          {!formData.isAlive && (
            <div className="member-field">
              <label htmlFor="dateOfDeath">Date of Death</label>

              <input
                id="dateOfDeath"
                type="date"
                name="dateOfDeath"
                value={formData.dateOfDeath}
                onChange={handleChange}
                min={formData.dateOfBirth || undefined}
                max={today}
              />
            </div>
          )}

          <div className="member-field">
            <label htmlFor="photoURL">Profile Photo URL</label>

            <input
              id="photoURL"
              type="url"
              name="photoURL"
              placeholder="https://example.com/photo.jpg"
              value={formData.photoURL}
              onChange={handleChange}
            />
          </div>

          <div className="member-field">
            <label htmlFor="biography">Biography</label>

            <textarea
              id="biography"
              name="biography"
              placeholder="Write a few words about this person..."
              value={formData.biography}
              onChange={handleChange}
              rows={4}
              maxLength={1000}
            />
          </div>

          <div className="member-form-actions">
            <button
              type="button"
              className="member-cancel-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button type="submit" className="member-save-btn" disabled={saving}>
              <Save size={18} />

              {saving ? "Saving..." : "Save Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MemberForm;
