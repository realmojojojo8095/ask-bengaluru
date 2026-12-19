type OpenUIWordmarkProps = { mode: "light" | "dark" };

// "Ask Bengaluru" wordmark with the NammaKasa mark. Used in the expanded sidebar.
export function OpenUIWordmark({ mode }: OpenUIWordmarkProps) {
  return (
    <div
      className="openui-agent-sidebar-header__agent-name"
      style={{ display: "flex", alignItems: "center", gap: 8 }}
    >
      <img src="/nk-logo.svg" alt="" width={24} height={24} style={{ borderRadius: 6 }} />
      <span
        style={{
          fontWeight: 650,
          fontSize: 15,
          color: mode === "dark" ? "#fff" : "#111",
          letterSpacing: -0.2,
        }}
      >
        Ask Bengaluru
      </span>
    </div>
  );
}
