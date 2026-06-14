import { useNavigate, Link } from "react-router-dom";
import { SignInForm } from "../components/auth/SignInForm";
import { useAuthStore } from "../stores/authStore";
import type { SignInInput } from "../stores/authStore";
import styles from "../components/auth/Auth.module.css";

export default function SignInPage() {
  const navigate = useNavigate();
  const signIn = useAuthStore((s) => s.signIn);
  const error = useAuthStore((s) => s.error);
  const status = useAuthStore((s) => s.status);

  const handleSubmit = async (input: SignInInput) => {
    try {
      await signIn(input);
      navigate("/chats", { replace: true });
    } catch {
      /* error is surfaced via the store */
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <h1 className={styles.brandTitle}>WhatsApp</h1>
          <p className={styles.brandSubtitle}>Sign in to continue</p>
        </div>
        <SignInForm onSubmit={handleSubmit} error={error} loading={status === "loading"} />
        <p className={styles.footer}>
          New here?{" "}
          <Link className={styles.link} to="/signup">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
