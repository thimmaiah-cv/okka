import React from "react";

import { UserPlus, Network } from "lucide-react";

import "../styles/AdminDashboard.css";

function AdminDashboard() {
  return (
    <main className="admin-dashboard">
      <div className="dashboard-heading">
        <h1>Manage Family Tree</h1>

        <p>
          Add and manage your family members.
        </p>
      </div>

      <div className="dashboard-empty">
        <Network size={72} strokeWidth={1.3} />

        <h2>Start your family tree</h2>

        <p>
          Add your first family member to begin
          building your family tree.
        </p>

        <button
          className="add-member-btn"
          disabled
          title="Member creation will be added in Phase 4"
        >
          <UserPlus size={20} />
          Add First Member
        </button>
      </div>
    </main>
  );
}

export default AdminDashboard;