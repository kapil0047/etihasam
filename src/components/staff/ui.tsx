export function H1({ children }: { children: React.ReactNode }) {
  return <h1 className="font-display text-4xl">{children}</h1>;
}
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-ink/10 bg-white p-5 ${className}`}>{children}</div>;
}
export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-ink/10 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-ivory-2 text-xs uppercase tracking-wide text-ink/70">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-3 py-2.5 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">{children}</tbody>
      </table>
    </div>
  );
}
export function Td({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-2.5 align-top ${className}`}>{children}</td>;
}
export function Badge({ tone = "neutral", children }: { tone?: "ok" | "warn" | "bad" | "neutral"; children: React.ReactNode }) {
  const c = { ok: "bg-[#e3efe4] text-[#24502f]", warn: "bg-[#f4ead6] text-[#7a5c27]", bad: "bg-[#f3e4e6] text-[#57252d]", neutral: "bg-ivory-2 text-ink/80" }[tone];
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${c}`}>{children}</span>;
}
export function Flash({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p role="status" className="mt-4 rounded-md bg-[#e3efe4] px-4 py-2 text-sm text-[#24502f]">
      {msg}
    </p>
  );
}
export const input = "field !min-h-10 !py-1.5 text-sm";
export const btn = "btn btn-ink !min-h-9 !px-3 text-sm";
export const btnGhost = "btn !min-h-9 !px-3 text-sm border border-ink/20 hover:border-ink";
