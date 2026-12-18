import React from "react";

import MemberCard from "./MemberCard";

import "../styles/FamilyTree.css";

function FamilyTree({ members }) {
  return (
    <div className="family-tree-canvas">
      {members.map((member) => (
        <MemberCard
          key={member.id}
          member={member}
        />
      ))}
    </div>
  );
}

export default FamilyTree;