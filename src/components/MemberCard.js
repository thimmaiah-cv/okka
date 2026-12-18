import React, { useState } from "react";

import { UserRound } from "lucide-react";

import "../styles/MemberCard.css";

function MemberCard({ member, actions }) {
  const [imageError, setImageError] = useState(false);

  const birthYear = member.dateOfBirth
    ? member.dateOfBirth.substring(0, 4)
    : "";

  const deathYear = member.dateOfDeath
    ? member.dateOfDeath.substring(0, 4)
    : "";

  function getLifeSpan() {
    if (member.isAlive) {
      return birthYear ? `Born ${birthYear}` : "";
    }

    if (!birthYear && !deathYear) {
      return "Deceased";
    }

    return `${birthYear || "?"} – ${deathYear || "?"}`;
  }

  return (
    <article className="family-member-card">
      <div className="member-avatar">
        {member.photoURL && !imageError ? (
          <img
            src={member.photoURL}
            alt={member.fullName}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
          />
        ) : (
          <UserRound size={42} strokeWidth={1.5} />
        )}
      </div>

      <h3 className="member-name">
        {member.fullName}
      </h3>

      {getLifeSpan() && (
        <p className="member-lifespan">
          {getLifeSpan()}
        </p>
      )}

      {member.biography && (
        <p className="member-biography">
          {member.biography}
        </p>
      )}

      {actions && (
        <div className="member-card-actions">
          {actions}
        </div>
      )}
    </article>
  );
}

export default MemberCard;