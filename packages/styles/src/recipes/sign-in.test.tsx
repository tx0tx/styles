import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { expect, it } from "vitest";
import { SignInPage } from "./sign-in.recipe.tsx";

it("sign-in lists both missing fields on an empty submit", async () => {
  const user = userEvent.setup();
  render(<SignInPage />);
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  const summary = screen.getByRole("alert");
  expect(summary.textContent).toContain("Enter your email address");
  expect(summary.textContent).toContain("Enter your password");
  const email = screen.getByRole("textbox", { name: "Email" });
  expect(email.getAttribute("aria-invalid")).toBe("true");
  await user.type(email, "ada@example.com");
  await user.type(screen.getByLabelText(/^Password/), "correct horse");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Signed in.");
});

it("sign-in rejects an email without @", async () => {
  const user = userEvent.setup();
  render(<SignInPage />);
  await user.type(screen.getByRole("textbox", { name: "Email" }), "ada.example.com");
  await user.type(screen.getByLabelText(/^Password/), "correct horse");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
  const summary = screen.getByRole("alert");
  expect(summary.textContent).toContain("Enter an email address like name@example.com");
  expect(summary.textContent).not.toContain("Enter your password");
});
