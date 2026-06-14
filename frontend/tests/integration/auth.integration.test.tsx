import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignUpForm } from "../../src/components/auth/SignUpForm";
import { SignInForm } from "../../src/components/auth/SignInForm";

describe("SignUpForm", () => {
  it("renders identifier, display name, and password fields", () => {
    render(<SignUpForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^display name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign up/i })).toBeInTheDocument();
  });

  it("submits entered credentials", async () => {
    const onSubmit = vi.fn();
    render(<SignUpForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/username/i), "alice");
    await userEvent.type(screen.getByLabelText(/^display name/i), "Alice");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      identifier: "alice",
      displayName: "Alice",
      password: "password123",
    });
  });
});

describe("SignInForm", () => {
  it("renders identifier and password fields", () => {
    render(<SignInForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  it("submits entered credentials", async () => {
    const onSubmit = vi.fn();
    render(<SignInForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/username/i), "alice");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      identifier: "alice",
      password: "password123",
    });
  });

  it("shows an error message when provided", () => {
    render(<SignInForm onSubmit={vi.fn()} error="Invalid credentials" />);
    expect(screen.getByRole("alert")).toHaveTextContent(/invalid credentials/i);
  });
});
