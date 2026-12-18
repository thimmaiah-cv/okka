import React, { useMemo } from "react";

import {
  Network,
  Users,
  Layers,
} from "lucide-react";

import FamilyTree from "../components/FamilyTree";

import useMembers from "../hooks/useMembers";

import {
  calculateGenerations,
} from "../utils/treeUtils";

import "../styles/Home.css";

function Home() {
  const {
    members,
    loading,
    error,
  } = useMembers();

  const generationCount = useMemo(
    () => calculateGenerations(members).length,
    [members]
  );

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
    <main className="home-container">
      <div className="home-heading">
        <h1>Our Family Tree</h1>

        <p>
          Discover our roots and explore our generations.
        </p>
      </div>

      <div className="tree-stats">
        <span>
          <Users size={18} />

          {members.length}{" "}

          {members.length === 1
            ? "Member"
            : "Members"}
        </span>

        <span>
          <Layers size={18} />

          {generationCount}{" "}

          {generationCount === 1
            ? "Generation"
            : "Generations"}
        </span>
      </div>

      {members.length === 0 ? (
        <div className="tree-container">
          <div className="empty-tree">
            <Network
              size={65}
              strokeWidth={1.3}
            />

            <h2>No family members yet</h2>

            <p>
              Family members will appear here
              once added by the administrator.
            </p>
          </div>
        </div>
      ) : (
        <FamilyTree members={members} />
      )}
    </main>
  );
}

export default Home;