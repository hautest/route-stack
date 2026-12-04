import { useState } from "react";
import { createPortal } from "react-dom";
import { createFileRoute } from "@tanstack/react-router";
import { Header } from "../ui";

export const Route = createFileRoute("/lab")({ component: Lab });

function Lab() {
  const [open, setOpen] = useState(false);
  return (
    <div className="page">
      <Header title="Lab" />
      <div className="lab-sticky">Sticky area</div>
      <div className="carousel" aria-label="Carousel">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>Card {i + 1}</div>
        ))}
      </div>
      <div className="inner-scroll" aria-label="Inner scroll">
        {Array.from({ length: 50 }, (_, i) => (
          <p key={i}>Inner line {i + 1}</p>
        ))}
      </div>
      <div className="content">
        <button className="button" onClick={() => setOpen(true)}>
          Open modal
        </button>
        {Array.from({ length: 40 }, (_, i) => (
          <p key={i}>Body line {i + 1}</p>
        ))}
      </div>
      <div className="fixed-bar">
        <button className="button">Bottom button</button>
      </div>
      {open &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setOpen(false)}>
            <div className="modal" role="dialog" aria-label="Lab modal">
              <p>A modal opened by the screen.</p>
              <button className="button" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
