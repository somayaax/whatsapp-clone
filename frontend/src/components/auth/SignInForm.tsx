import { useState, type FormEvent } from "react";
import type { SignInInput } from "../../stores/authStore";
import styles from "./Auth.module.css";

interface SignInFormProps {
  onSubmit: (input: SignInInput) => void;
  error?: string | null;
  loading?: boolean;
}

export function SignInForm({ onSubmit, error, loading }: SignInFormProps) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ identifier, password });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {error ? (
        <div className={styles.error} role="alert">
          {error}
        </div>
      ) : null}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="signin-identifier">
          Username
        </label>
        <input
          id="signin-identifier"
          className={styles.input}
          type="text"
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="signin-password">
          Password
        </label>
        <input
          id="signin-password"
          className={styles.input}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button className={styles.button} type="submit" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
