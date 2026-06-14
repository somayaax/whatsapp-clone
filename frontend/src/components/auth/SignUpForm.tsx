import { useState, type FormEvent } from "react";
import type { SignUpInput } from "../../stores/authStore";
import styles from "./Auth.module.css";

interface SignUpFormProps {
  onSubmit: (input: SignUpInput) => void;
  error?: string | null;
  loading?: boolean;
}

export function SignUpForm({ onSubmit, error, loading }: SignUpFormProps) {
  const [identifier, setIdentifier] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ identifier, displayName, password });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {error ? (
        <div className={styles.error} role="alert">
          {error}
        </div>
      ) : null}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="signup-identifier">
          Username
        </label>
        <input
          id="signup-identifier"
          className={styles.input}
          type="text"
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="signup-displayname">
          Display name
        </label>
        <input
          id="signup-displayname"
          className={styles.input}
          type="text"
          autoComplete="name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="signup-password">
          Password
        </label>
        <input
          id="signup-password"
          className={styles.input}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <button className={styles.button} type="submit" disabled={loading}>
        {loading ? "Creating account…" : "Sign up"}
      </button>
    </form>
  );
}
