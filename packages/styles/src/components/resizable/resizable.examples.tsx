import { useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanels } from "./resizable.tsx";

const frame = { blockSize: "12rem", border: "1px solid currentColor" };

export function Basic() {
  return (
    <ResizablePanels style={frame}>
      <ResizablePanel minSize={20}>
        <p style={{ margin: "0.75rem" }}>Explorer</p>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize explorer" />
      <ResizablePanel>
        <p style={{ margin: "0.75rem" }}>Editor</p>
      </ResizablePanel>
    </ResizablePanels>
  );
}

export function ThreePanels() {
  return (
    <ResizablePanels defaultSizes={[25, 50, 25]} style={frame}>
      <ResizablePanel minSize={15}>
        <p style={{ margin: "0.75rem" }}>Folders</p>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize folders" />
      <ResizablePanel minSize={30}>
        <p style={{ margin: "0.75rem" }}>Message list</p>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize message list" />
      <ResizablePanel minSize={15}>
        <p style={{ margin: "0.75rem" }}>Reading pane</p>
      </ResizablePanel>
    </ResizablePanels>
  );
}

export function Vertical() {
  return (
    <ResizablePanels orientation="vertical" defaultSizes={[60, 40]} style={{ blockSize: "16rem" }}>
      <ResizablePanel minSize={20}>
        <p style={{ margin: "0.75rem" }}>Code</p>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize terminal" />
      <ResizablePanel minSize={20} maxSize={70}>
        <p style={{ margin: "0.75rem" }}>Terminal</p>
      </ResizablePanel>
    </ResizablePanels>
  );
}

export function Controlled() {
  const [sizes, setSizes] = useState([30, 70]);
  return (
    <div>
      <p>Sidebar width: {Math.round(sizes[0] ?? 0)}%</p>
      <ResizablePanels sizes={sizes} onSizesChange={setSizes} style={frame}>
        <ResizablePanel minSize={10} maxSize={50}>
          <p style={{ margin: "0.75rem" }}>Sidebar</p>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize sidebar" />
        <ResizablePanel>
          <p style={{ margin: "0.75rem" }}>Content</p>
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
