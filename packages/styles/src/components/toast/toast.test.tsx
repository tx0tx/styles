import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { Toaster, type ToastOptions, ToastProvider, useToast } from "./toast.tsx";

function Raise({ label = "Raise", ...options }: ToastOptions & { label?: string }) {
  const { add } = useToast();
  return (
    <button type="button" onClick={() => add(options)}>
      {label}
    </button>
  );
}

function Fixture({ children }: { children: ReactNode }) {
  return (
    <ToastProvider timeout={0}>
      {children}
      <Toaster closeLabel="Dismiss message" />
    </ToastProvider>
  );
}

describe("Toast", () => {
  it("shows the title and description of a raised toast", async () => {
    render(
      <Fixture>
        <Raise title="Saved" description="Changes stored" />
      </Fixture>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Raise" }));
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(screen.getByText("Changes stored")).toBeInTheDocument();
  });

  it("shows the action and runs its handler, then dismisses", async () => {
    const onUndo = vi.fn();
    render(
      <Fixture>
        <Raise title="Archived" action={{ label: "Undo", onClick: onUndo }} />
      </Fixture>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Raise" }));
    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText("Archived")).not.toBeInTheDocument());
  });

  it("dismisses with the translated dismiss button", async () => {
    render(
      <Fixture>
        <Raise title="Heads up" />
      </Fixture>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Raise" }));
    await userEvent.hover(await screen.findByRole("dialog", { name: "Heads up" }));
    await userEvent.click(await screen.findByRole("button", { name: "Dismiss message" }));
    await waitFor(() => expect(screen.queryByText("Heads up")).not.toBeInTheDocument());
  });

  it("marks the toast with its tone", async () => {
    render(
      <Fixture>
        <Raise title="Done" tone="success" />
      </Fixture>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Raise" }));
    const toast = (await screen.findByText("Done")).closest("[data-tone]");
    expect(toast).toHaveAttribute("data-tone", "success");
  });

  it("announces danger toasts urgently and other tones politely", async () => {
    render(
      <Fixture>
        <Raise title="Failed" tone="danger" label="Fail" />
        <Raise title="Fine" tone="info" label="Inform" />
      </Fixture>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Fail" }));
    expect(await screen.findByRole("alertdialog", { hidden: true })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Inform" }));
    expect(await screen.findByText("Fine")).toBeInTheDocument();
  });
});
