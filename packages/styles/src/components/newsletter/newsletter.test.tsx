import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Newsletter } from "./newsletter.tsx";

const EMAIL = "ada@example.com";

async function subscribe(email = EMAIL) {
  await userEvent.type(screen.getByRole("textbox", { name: "Email address" }), email);
  await userEvent.click(screen.getByRole("button", { name: "Subscribe" }));
}

describe("Newsletter with onSubscribe", () => {
  it("passes the entered email to onSubscribe", async () => {
    const onSubscribe = vi.fn();
    render(<Newsletter title="Join" onSubscribe={onSubscribe} />);
    await subscribe();
    expect(onSubscribe).toHaveBeenCalledExactlyOnceWith(EMAIL);
  });

  it("shows the success message and clears the field when onSubscribe resolves", async () => {
    render(
      <Newsletter title="Join" onSubscribe={() => Promise.resolve()} success="Welcome aboard." />,
    );
    await subscribe();
    expect(await screen.findByText("Welcome aboard.")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue("");
  });

  it("shows the error message and marks the input invalid when onSubscribe rejects", async () => {
    render(
      <Newsletter
        title="Join"
        onSubscribe={() => Promise.reject(new Error("offline"))}
        error="We could not reach the server."
      />,
    );
    await subscribe();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We could not reach the server.");
    const input = screen.getByRole("textbox", { name: "Email address" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("We could not reach the server.");
  });

  it("keeps the typed email after a failure so it can be retried", async () => {
    render(<Newsletter title="Join" onSubscribe={() => Promise.reject(new Error("offline"))} />);
    await subscribe();
    await screen.findByRole("alert");
    expect(screen.getByRole("textbox", { name: "Email address" })).toHaveValue(EMAIL);
  });

  it("blocks a second submit while onSubscribe is pending", async () => {
    let finish: () => void = () => {};
    const onSubscribe = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(<Newsletter title="Join" onSubscribe={onSubscribe} />);
    await subscribe();
    await userEvent.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(onSubscribe).toHaveBeenCalledTimes(1);
    finish();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Subscribe" })).not.toHaveAttribute("aria-busy"),
    );
  });

  it("does not call onSubscribe for an invalid email", async () => {
    const onSubscribe = vi.fn();
    render(<Newsletter title="Join" onSubscribe={onSubscribe} />);
    await subscribe("not-an-email");
    expect(onSubscribe).not.toHaveBeenCalled();
  });
});

describe("Newsletter with action", () => {
  it("renders a plain form that posts to the action", () => {
    render(<Newsletter title="Join" action="/api/subscribe" />);
    const form = screen.getByRole("textbox", { name: "Email address" }).closest("form");
    expect(form).toHaveAttribute("action", "/api/subscribe");
    expect(form).toHaveAttribute("method", "post");
  });

  it("shows the error for a status of error", () => {
    render(
      <Newsletter
        title="Join"
        action="/api/subscribe"
        status="error"
        error="Already on the list."
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Already on the list.");
  });
});
