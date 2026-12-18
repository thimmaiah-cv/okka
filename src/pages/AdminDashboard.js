import React, { useState } from "react";

import {
  UserPlus,
  Network,
} from "lucide-react";

import MemberForm from "../components/MemberForm";
import FamilyTree from "../components/FamilyTree";

import useMembers from "../hooks/useMembers";

import {
  addFirstMember,
} from "../services/memberService";

import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const [showForm, setShowForm] = useState(false);

  const {
    members,
    loading,
    error,
  } = useMembers();

  async function handleAddFirstMember(memberData) {
    await addFirstMember(memberData);
  }

  if (loading) {
    return (
      <div className="tree-message">
        Loading family tree...
      </div>
    );
  }

  if (error) {
    return (
      <div className="tree-message tree-error">
        {error}
      </div>
    );
  }

  return (
    <main className="admin-dashboard">
      <div className="dashboard-heading">
        <h1>Manage Family Tree</h1>

        <p>
          {members.length === 0
            ? "Begin building your family tree."
            : `${members.length} family ${
                members.length === 1
                  ? "member"
                  : "members"
              }`}
        </p>
      </div>

      {members.length === 0 ? (
        <div className="dashboard-empty">
          <Network
            size={72}
            strokeWidth={1.3}
          />

          <h2>Start your family tree</h2>

          <p>
            Add your first family member to
            begin building your family tree.
          </p>

          <button
            className="add-member-btn"
            onClick={() => setShowForm(true)}
          >
            <UserPlus size={20} />
            Add First Member
          </button>
        </div>
      ) : (
        <FamilyTree members={members} />
      )}

      {showForm && (
        <MemberForm
          title="Add First Member"
          onClose={() => setShowForm(false)}
          onSave={handleAddFirstMember}
        />
      )}
    </main>
  );
}

export default AdminDashboard;