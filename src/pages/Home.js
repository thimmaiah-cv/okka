import React from "react";
import { Network, Users, Layers } from "lucide-react";

import "../styles/Home.css";

function Home() {
  return (
    <main className="home-container">
      <div className="home-heading">
        <h1>Our Family Tree</h1>

        <p>Discover our roots and explore our generations.</p>
      </div>

      <div className="tree-stats">
        <span>
          <Users size={18} />0 Members
        </span>

        <span>
          <Layers size={18} />0 Generations
        </span>
      </div>

      <div className="tree-container">
        <div className="empty-tree">
          <Network size={65} strokeWidth={1.3} />

          <h2>No family members yet</h2>

          <p>
            Family members will appear here once added by the administrator.
          </p>
        </div>
      </div>
    </main>
  );
}

export default Home;
