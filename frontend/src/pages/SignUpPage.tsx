import { useNavigate, Link } from "react-router-dom";
import { SignUpForm } from "../components/auth/SignUpForm";
import { useAuthStore } from "../stores/authStore";
import type { SignUpInput } from "../stores/authStore";
import styles from "../components/auth/Auth.module.css";

export default function SignUpPage() {
  const navigate = useNavigate();
  const signUp = useAuthStore((s) => s.signUp);
  const error = useAuthStore((s) => s.error);
  const status = useAuthStore((s) => s.status);

  const handleSubmit = async (input: SignUpInput) => {
    try {
      await signUp(input);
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
          <p className={styles.brandSubtitle}>Create your account</p>
        </div>
        <SignUpForm onSubmit={handleSubmit} error={error} loading={status === "loading"} />
        <p className={styles.footer}>
          Already have an account?{" "}
          <Link className={styles.link} to="/signin">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
