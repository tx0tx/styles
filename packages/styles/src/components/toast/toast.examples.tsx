import { useState } from "react";
import { Button } from "../button/button.tsx";
import { Toaster, ToastProvider, type ToastTone, useToast } from "./toast.tsx";

const TONE_MESSAGES: Record<ToastTone, { title: string; description: string }> = {
  neutral: { title: "Draft saved", description: "Your changes are stored on this device." },
  success: { title: "Invoice sent", description: "Acme Ltd will receive it within a minute." },
  warning: { title: "Storage almost full", description: "You have used 92% of your 10 GB plan." },
  danger: { title: "Payment failed", description: "Your card was declined. Update it to retry." },
  info: { title: "New version available", description: "Reload the page to get the latest fixes." },
};

function ToneButtons() {
  const { add } = useToast();
  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {(Object.keys(TONE_MESSAGES) as ToastTone[]).map((tone) => (
        <Button
          key={tone}
          variant="outline"
          size="sm"
          onClick={() => add({ tone, ...TONE_MESSAGES[tone] })}
        >
          {tone}
        </Button>
      ))}
    </div>
  );
}

export function Tones() {
  return (
    <ToastProvider>
      <ToneButtons />
      <Toaster />
    </ToastProvider>
  );
}

function ArchiveButton() {
  const { add } = useToast();
  const [archived, setArchived] = useState(false);
  return (
    <div style={{ display: "grid", gap: "0.5rem", justifyItems: "start" }}>
      <Button
        variant="outline"
        onClick={() => {
          setArchived(true);
          add({
            tone: "success",
            title: "Conversation archived",
            action: { label: "Undo", onClick: () => setArchived(false) },
          });
        }}
      >
        Archive conversation
      </Button>
      <p style={{ margin: 0 }}>Status: {archived ? "Archived" : "In inbox"}</p>
    </div>
  );
}

export function WithUndoAction() {
  return (
    <ToastProvider>
      <ArchiveButton />
      <Toaster />
    </ToastProvider>
  );
}

const UPLOAD_DURATION_MS = 1800;

function UploadButton() {
  const { promise } = useToast();
  const [attempt, setAttempt] = useState(0);
  const upload = () => {
    const succeeds = attempt % 2 === 0;
    setAttempt((count) => count + 1);
    const request = new Promise<{ name: string }>((resolve, reject) => {
      setTimeout(
        () => (succeeds ? resolve({ name: "q3-report.pdf" }) : reject(new Error("Network error"))),
        UPLOAD_DURATION_MS,
      );
    });
    promise(request, {
      loading: "Uploading q3-report.pdf",
      success: (file) => ({ title: "Upload complete", description: `${file.name} is ready.` }),
      error: { title: "Upload failed", description: "Check your connection and try again." },
    }).catch(() => undefined);
  };
  return (
    <Button variant="outline" onClick={upload}>
      Upload report
    </Button>
  );
}

export function PromiseStates() {
  return (
    <ToastProvider>
      <UploadButton />
      <Toaster />
    </ToastProvider>
  );
}

const POSITIONS = [
  "top-start",
  "top-center",
  "top-end",
  "bottom-start",
  "bottom-center",
  "bottom-end",
] as const;

type Position = (typeof POSITIONS)[number];

function PositionButtons({ onPick }: { onPick: (position: Position) => void }) {
  const { add } = useToast();
  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {POSITIONS.map((position) => (
        <Button
          key={position}
          variant="soft"
          tone="neutral"
          size="sm"
          onClick={() => {
            onPick(position);
            add({
              title: `Toast at ${position}`,
              description: "Swipe it toward the edge to dismiss.",
            });
          }}
        >
          {position}
        </Button>
      ))}
    </div>
  );
}

export function Positions() {
  const [position, setPosition] = useState<Position>("bottom-end");
  return (
    <ToastProvider limit={2}>
      <PositionButtons onPick={setPosition} />
      <Toaster position={position} />
    </ToastProvider>
  );
}

function ConnectionButton() {
  const { add, close } = useToast();
  return (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <Button
        variant="outline"
        tone="danger"
        onClick={() =>
          add({
            id: "connection",
            tone: "danger",
            title: "Connection lost",
            description: "Reconnecting. Changes are saved locally.",
            duration: 0,
          })
        }
      >
        Go offline
      </Button>
      <Button variant="ghost" tone="neutral" onClick={() => close("connection")}>
        Reconnect
      </Button>
    </div>
  );
}

export function PersistentError() {
  return (
    <ToastProvider>
      <ConnectionButton />
      <Toaster closeLabel="Dismiss message" />
    </ToastProvider>
  );
}
