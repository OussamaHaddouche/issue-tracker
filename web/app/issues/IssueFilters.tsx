"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRIORITIES } from "@/lib/issues";

const selectClass =
  "rounded-md border border-input bg-secondary px-2.5 py-[7px] text-foreground";

export function IssueFilters({
  labels,
  label,
  priority,
}: {
  labels: string[];
  label: string;
  priority: string;
}) {
  const router = useRouter();

  function setFilter(name: "label" | "priority", value: string) {
    const params = new URLSearchParams();
    const next = { label, priority, [name]: value };
    if (next.label) params.set("label", next.label);
    if (next.priority) params.set("priority", next.priority);
    const query = params.toString();
    // Changing a filter always goes back to the first page.
    router.push(query ? `/issues?${query}` : "/issues");
  }

  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">Filters</legend>
      <label className="flex items-center gap-2 text-muted-foreground">
        Label
        <select
          className={selectClass}
          value={label}
          onChange={(e) => setFilter("label", e.target.value)}
        >
          <option value="">All labels</option>
          {labels.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-muted-foreground">
        Priority
        <select
          className={selectClass}
          value={priority}
          onChange={(e) => setFilter("priority", e.target.value)}
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <Link
        href="/search"
        className="ml-auto rounded-md border border-input px-3 py-[7px] text-muted-foreground hover:text-foreground"
      >
        Search issues
      </Link>
    </fieldset>
  );
}
