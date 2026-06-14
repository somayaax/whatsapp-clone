import type { ReactNode } from "react";
import styles from "./Shell.module.css";

interface MobileShellProps {
  children: ReactNode;
}

/** Full-screen single-column layout (Figma mobile fidelity). */
export function MobileShell({ children }: MobileShellProps) {
  return <div className={styles.mobile}>{children}</div>;
}
