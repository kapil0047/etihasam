/** Re-mounts on navigation: a soft, opacity-only page transition (no transform,
    so fixed booking controls are never displaced). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
