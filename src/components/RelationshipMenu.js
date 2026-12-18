import React from "react";

import {
  X,
  UserRound,
  Heart,
  Baby,
  UsersRound,
  ChevronRight,
} from "lucide-react";

import "../styles/RelationshipMenu.css";

function RelationshipMenu({
  member,
  onSelect,
  onClose,
}) {
  const hasParents =
    member.fatherId || member.motherId;

  const canAddChild =
    member.gender === "Male" ||
    member.gender === "Female";

  const relationships = [
    {
      id: "father",
      label: "Add Father",
      icon: UserRound,
      available: !member.fatherId,
    },

    {
      id: "mother",
      label: "Add Mother",
      icon: UserRound,
      available: !member.motherId,
    },

    {
      id: "spouse",
      label: "Add Spouse",
      icon: Heart,
      available: true,
    },

    {
      id: "son",
      label: "Add Son",
      icon: Baby,
      available: canAddChild,
    },

    {
      id: "daughter",
      label: "Add Daughter",
      icon: Baby,
      available: canAddChild,
    },

    {
      id: "brother",
      label: "Add Brother",
      icon: UsersRound,
      available: Boolean(hasParents),
    },

    {
      id: "sister",
      label: "Add Sister",
      icon: UsersRound,
      available: Boolean(hasParents),
    },
  ];

  return (
    <div className="relationship-overlay">
      <div
        className="relationship-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="relationship-title"
      >
        <div className="relationship-header">
          <h2 id="relationship-title">
            Add Relative
          </h2>

          <button
            className="relationship-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={22} />
          </button>
        </div>

        <p className="relationship-description">
          Select a relationship for
          <strong> {member.fullName}</strong>
        </p>

        <div className="relationship-options">
          {relationships
            .filter((item) => item.available)
            .map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className="relationship-option"
                  onClick={() => onSelect(item.id)}
                >
                  <div className="relationship-icon">
                    <Icon size={21} />
                  </div>

                  <span>{item.label}</span>

                  <ChevronRight size={18} />
                </button>
              );
            })}
        </div>

        {!hasParents && (
          <p className="relationship-note">
            Add a parent to enable sibling relationships.
          </p>
        )}

        {!canAddChild && (
          <p className="relationship-note">
            Child creation currently requires a
            father or mother role.
          </p>
        )}
      </div>
    </div>
  );
}

export default RelationshipMenu;