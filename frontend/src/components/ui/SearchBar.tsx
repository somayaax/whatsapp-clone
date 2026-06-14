import styles from "./SearchBar.module.css";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

/** Always-visible search input for the Chats header (replaces Figma Edit/compose). */
export function SearchBar({ value, onChange, placeholder, ariaLabel }: SearchBarProps) {
  return (
    <div className={styles.wrapper}>
      <span className={styles.icon} aria-hidden>
        🔍
      </span>
      <input
        type="search"
        className={styles.input}
        placeholder={placeholder ?? "Search or start a new chat"}
        aria-label={ariaLabel ?? "Search chats"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
