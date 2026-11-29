import type { ReactNode } from "react";
import { Todo } from "@/components/ui/Todo";

/** A value from site config, or a visible TODO marker until it's filled in. */
export function fill(value: string | null | undefined, todo: string): ReactNode {
  return value ?? <Todo>{todo}</Todo>;
}

/** A small table inside a legal section (purposes, retention, contact details). */
export function LegalTable({
  label,
  head,
  rows,
}: {
  label: string;
  head: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto rounded-sm" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full min-w-[30rem] text-left text-sm">
        <thead className="label text-ink-soft">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="py-2 pr-4 font-normal last:pr-0">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line/40 border-y border-line/40">
          {rows.map((r, i) => (
            <tr key={i} className="align-top">
              {r.map((c, j) => (
                <td key={j} className={j === 0 ? "py-3 pr-4 font-medium" : "py-3 pr-4 last:pr-0"}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The Grievance Officer's details (both documents publish the same table). */
export function grievanceRows(g: {
  name: string | null;
  designation: string | null;
  email: string | null;
  phone: string | null;
  hours: string;
  address: string | null;
}): ReactNode[][] {
  return [
    ["Name", fill(g.name, "Grievance Officer's name")],
    ["Designation", fill(g.designation, "title, e.g. Founder")],
    ["Email", g.email ? <a href={`mailto:${g.email}`}>{g.email}</a> : <Todo>grievance email</Todo>],
    ["Phone", g.phone ? <a href={`tel:${g.phone}`}>{g.phone}</a> : <Todo>phone number</Todo>],
    ["Address", fill(g.address, "full postal address, India")],
    ["Hours", g.hours],
  ];
}
