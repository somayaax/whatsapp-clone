import type { ReactNode } from "react";
import styles from "./Shell.module.css";

interface DesktopShellProps {
  sidebar: ReactNode;
  main: ReactNode;
}

/** Split-pane layout for ≥768px (FR-019): conversation list left, thread right. */
export function DesktopShell({ sidebar, main }: DesktopShellProps) {
  return (
    <div className={styles.desktop}>
      <aside className={styles.sidebar}>{sidebar}</aside>
      <main className={styles.main}>{main}</main>
    </div>
  );
}
