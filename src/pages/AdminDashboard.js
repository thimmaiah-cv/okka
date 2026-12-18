import React, { useState } from "react";

import { UserPlus, Network } from "lucide-react";

import MemberForm from "../components/MemberForm";
import FamilyTree from "../components/FamilyTree";

import RelationshipMenu from "../components/RelationshipMenu";

import useMembers from "../hooks/useMembers";

import { addFirstMember, addRelative } from "../services/memberService";

import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const { members, loading, error } = useMembers();

  const [showForm, setShowForm] = useState(false);

  const [showRelationshipMenu, setShowRelationshipMenu] = useState(false);

  const [selectedMemberId, setSelectedMemberId] = useState(null);

  const [relationship, setRelationship] = useState("");

  const selectedMember = members.find(
    (member) => member.id === selectedMemberId,
  );

  function handleFirstMember() {
    setSelectedMemberId(null);
    setRelationship("");
    setShowForm(true);
  }

  function handleAddRelative(member) {
    setSelectedMemberId(member.id);
    setShowRelationshipMenu(true);
  }

  function handleRelationshipSelect(type) {
    setRelationship(type);
    setShowRelationshipMenu(false);
    setShowForm(true);
  }

  function handleClose() {
    setShowForm(false);
    setShowRelationshipMenu(false);
    setSelectedMemberId(null);
    setRelationship("");
  }

  async function handleSave(memberData, otherParentId) {
    if (selectedMemberId && relationship) {
      await addRelative(
        selectedMemberId,
        relationship,
        memberData,
        otherParentId,
      );
    } else {
      await addFirstMember(memberData);
    }
  }

  function getFormTitle() {
    if (!relationship || !selectedMember) {
      return "Add First Member";
    }

    const formattedRelationship =
      relationship.charAt(0).toUpperCase() + relationship.slice(1);

    return `Add ${formattedRelationship} of ${selectedMember.fullName}`;
  }

  if (loading) {
    return <div className="tree-message">Loading family tree...</div>;
  }

  if (error) {
    return <div className="tree-message tree-error">{error}</div>;
  }

  return (
    <main className="admin-dashboard">
      <div className="dashboard-heading">
        <h1>Manage Family Tree</h1>

        <p>
          {members.length === 0
            ? "Begin building your family tree."
            : `${members.length} family ${
                members.length === 1 ? "member" : "members"
              }`}
        </p>
      </div>

      {members.length === 0 ? (
        <div className="dashboard-empty">
          <Network size={72} strokeWidth={1.3} />

          <h2>Start your family tree</h2>

          <p>
            Add your first family member to begin building your family tree.
          </p>

          <button className="add-member-btn" onClick={handleFirstMember}>
            <UserPlus size={20} />
            Add First Member
          </button>
        </div>
      ) : (
        <FamilyTree
          members={members}
          isAdmin={true}
          onAddRelative={handleAddRelative}
        />
      )}

      {showRelationshipMenu && selectedMember && (
        <RelationshipMenu
          member={selectedMember}
          onSelect={handleRelationshipSelect}
          onClose={handleClose}
        />
      )}

      {showForm && (
        <MemberForm
          key={`${selectedMemberId}-${relationship}`}
          title={getFormTitle()}
          relationship={relationship}
          selectedMember={selectedMember}
          members={members}
          onClose={handleClose}
          onSave={handleSave}
        />
      )}
    </main>
  );
}

export default AdminDashboard;
