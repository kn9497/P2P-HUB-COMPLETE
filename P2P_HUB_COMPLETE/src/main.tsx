import React from "react";
import { createRoot } from "react-dom/client";
import P2PHub from "../p2p_hub";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("P2P HUB root element is missing.");

createRoot(rootElement).render(
  <React.StrictMode>
    <P2PHub />
  </React.StrictMode>,
);
