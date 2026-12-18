import React, { useMemo, useRef, useState, useEffect } from "react";
import { Plus, Minus, Maximize, UserPlus } from "lucide-react";
import { calculateGenerations } from "../utils/treeUtils";
import { branchLayout } from "../utils/branchLayout";
import "../styles/FamilyTree.css";

import { useAvatars } from "../avatars";
import { UserRound } from "lucide-react";
function Face({ src }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? (
    <img
      src={src}
      draggable={false}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  ) : (
    <b>
      <UserRound />
    </b>
  );
}
export default function FamilyTree({
  members,
  isAdmin = false,
  onAddRelative,
}) {
  const { images } = useAvatars();
  const view = useRef(null),
    drag = useRef(null),
    details = useRef(null);
  const [selected, select] = useState(null),
    [scale, setScale] = useState(null),
    [fit, setFit] = useState(1);
  const admin = Boolean(isAdmin && onAddRelative);
  const tree = useMemo(
    () => branchLayout(calculateGenerations(members), admin),
    [members, admin],
  );
  const { width, height, nodes, edges, w, h } = tree;
  const zoom = scale ?? fit;
  const person = members.find((m) => m.id === selected);
  useEffect(() => {
    const el = view.current;
    const observer = new ResizeObserver(() =>
      setFit(
        Math.min(
          1,
          Math.max(1, el.clientWidth - 32) / width,
          Math.max(1, el.clientHeight - 32) / height,
        ),
      ),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, height]);
  function resize(factor) {
    const el = view.current;
    const next = Math.min(2.5, Math.max(Math.min(0.1, fit), zoom * factor));
    const x =
      (el.scrollLeft +
        el.clientWidth / 2 -
        Math.max(0, (el.clientWidth - width * zoom) / 2)) /
      zoom;
    const y =
      (el.scrollTop +
        el.clientHeight / 2 -
        Math.max(0, (el.clientHeight - height * zoom) / 2)) /
      zoom;
    setScale(next);
    requestAnimationFrame(() =>
      el.scrollTo(
        x * next - el.clientWidth / 2,
        y * next - el.clientHeight / 2,
      ),
    );
  }
  function start(e) {
    if (
      e.pointerType === "touch" ||
      e.button !== 0 ||
      e.target.closest("button")
    )
      return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    drag.current = [el.scrollLeft + e.clientX, el.scrollTop + e.clientY];
  }
  function move(e) {
    if (drag.current)
      e.currentTarget.scrollTo(
        drag.current[0] - e.clientX,
        drag.current[1] - e.clientY,
      );
  }
  return (
    <div className="okka">
      <div className="ok-tools">
        <span>Parent & child</span>
        <span>Spouses</span>
        <button aria-label="Zoom out" onClick={() => resize(0.8)}>
          <Minus size={17} />
        </button>
        {Math.max(1, Math.round(zoom * 100))}%
        <button aria-label="Zoom in" onClick={() => resize(1.25)}>
          <Plus size={17} />
        </button>
        <button onClick={() => setScale(null)}>
          <Maximize size={16} /> Fit
        </button>
      </div>
      <div
        className="ok-view"
        tabIndex={0}
        role="region"
        aria-label="Family tree"
        ref={view}
        onPointerDown={start}
        onPointerMove={move}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div
          style={{
            width: width * zoom,
            height: height * zoom,
            overflow: "hidden",
            margin: "auto",
            flex: "none",
          }}
        >
          <div
            style={{
              position: "relative",
              width,
              height,
              transformOrigin: "0 0",
              transform: "scale(" + zoom + ")",
            }}
          >
            <svg width={width} height={height} aria-hidden="true">
              {edges.map(({ kind, d }, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke={kind === "spouse" ? "#bf6750" : "#618b76"}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              ))}
            </svg>
            {nodes.map(({ person: p, x, y }) => (
              <div
                key={p.id}
                className="ok-card"
                style={{ left: x - w / 2, top: y, width: w, height: h }}
              >
                <button
                  className="ok-person"
                  // onClick={() => {
                  //   select(p.id);
                  //   details.current.showModal();
                  // }}
                >
                  <Face
                    key={images[p.avatarId] || p.photoURL}
                    src={images[p.avatarId] || p.photoURL}
                  />
                  <span>
                    {p.fullName}
                    {/* <small>
                      {p.dateOfBirth?.slice(0, 4)}
                      {p.isAlive === false
                        ? " – " + (p.dateOfDeath?.slice(0, 4) || "Deceased")
                        : ""}
                    </small> */}
                  </span>
                </button>
                {admin && (
                  <button className="ok-add" onClick={() => onAddRelative(p)}>
                    <UserPlus size={16} /> Add Relative
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <dialog ref={details} aria-label="Member profile">
        <h2>{person?.fullName}</h2>
        <p>
          {person?.dateOfBirth} {person?.dateOfDeath}
        </p>
        <p>{person?.biography}</p>
        <button onClick={() => details.current.close()}>Close</button>
      </dialog>
    </div>
  );
}
