import Link from "next/link";
import { Suspense } from "react";
import {
  formatIssueId,
  getIssues,
  type Issue,
  PRIORITIES,
  type Priority,
  timeAgo,
} from "@/lib/issues";
import { cn } from "@/lib/utils";
import { IssueFilters } from "./IssueFilters";

const PAGE_SIZE = 20;

const columns =
  "grid grid-cols-[96px_minmax(0,1fr)_220px_110px_90px] items-center gap-3 px-4";

export default function IssuesPage(props: PageProps<"/issues">) {
  return (
    <main className="flex flex-col gap-5 px-10 py-7">
      <Suspense fallback={<IssuesSkeleton />}>
        <IssueList searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

async function IssueList({
  searchParams,
}: Pick<PageProps<"/issues">, "searchParams">) {
  const params = await searchParams;
  const label = first(params.label);
  const priorityParam = first(params.priority);
  const priority = PRIORITIES.includes(priorityParam as Priority)
    ? priorityParam
    : "";

  const issues = await getIssues();
  const now = Date.now();

  const labels = [...new Set(issues.flatMap((i) => i.labels))].sort();
  const filtered = issues
    .filter((i) => !label || i.labels.includes(label))
    .filter((i) => !priority || i.priority === priority)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(
    Math.max(1, Number.parseInt(first(params.page), 10) || 1),
    pageCount,
  );
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pageHref = (n: number) => {
    const query = new URLSearchParams();
    if (label) query.set("label", label);
    if (priority) query.set("priority", priority);
    if (n > 1) query.set("page", String(n));
    const qs = query.toString();
    return qs ? `/issues?${qs}` : "/issues";
  };

  return (
    <>
      <Header
        count={`${filtered.length} ${filtered.length === 1 ? "issue" : "issues"}`}
      />
      <IssueFilters labels={labels} label={label} priority={priority} />
      {rows.length === 0 ? (
        <EmptyState label={label} priority={priority} />
      ) : (
        <>
          <Table>
            {rows.map((issue) => (
              <IssueRow key={issue.id} issue={issue} now={now} />
            ))}
          </Table>
          <nav
            aria-label="Pagination"
            className="flex items-center justify-between text-muted-foreground"
          >
            <span>
              Page {page} of {pageCount}
            </span>
            <span className="flex gap-2">
              <PageLink href={page > 1 ? pageHref(page - 1) : null}>
                Previous
              </PageLink>
              <PageLink href={page < pageCount ? pageHref(page + 1) : null}>
                Next
              </PageLink>
            </span>
          </nav>
        </>
      )}
    </>
  );
}

function Header({ count }: { count?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-baseline gap-3">
        <h1 className="m-0 text-[22px] font-semibold">Issues</h1>
        {count && <span className="text-muted-foreground">{count}</span>}
      </div>
      <Link
        href="/issues/new"
        className="rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground hover:bg-primary/90"
      >
        New issue
      </Link>
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[10px] border border-border">
      <div className="min-w-[720px]">
        <div
          className={cn(
            columns,
            "border-b border-border py-2.5 text-xs text-muted-foreground",
          )}
        >
          <span>ID</span>
          <span>Title</span>
          <span>Labels</span>
          <span>Priority</span>
          <span>Updated</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function IssueRow({ issue, now }: { issue: Issue; now: number }) {
  return (
    <Link
      href={`/issues/${issue.id}`}
      className={cn(
        columns,
        "border-b border-border/60 py-3 last:border-b-0 hover:bg-muted/40",
      )}
    >
      <span className="text-muted-foreground tabular-nums">
        {formatIssueId(issue.id)}
      </span>
      <span className="truncate">{issue.title}</span>
      <span className="flex flex-wrap gap-1.5">
        {issue.labels.map((l) => (
          <span
            key={l}
            className="rounded-full bg-muted px-2 py-0.5 text-xs text-foreground/80"
          >
            {l}
          </span>
        ))}
        {issue.labels.length === 0 && (
          <span className="rounded-full border border-dashed border-muted-foreground px-2 py-0.5 text-xs text-muted-foreground">
            Untriaged
          </span>
        )}
      </span>
      <PriorityBadge priority={issue.priority} />
      <span className="text-[13px] text-muted-foreground">
        {timeAgo(issue.updatedAt, now)}
      </span>
    </Link>
  );
}

const priorityClass: Record<Priority, string> = {
  High: "bg-high/15 text-high",
  Medium: "bg-medium/15 text-medium",
  Low: "bg-muted text-muted-foreground",
};

function PriorityBadge({ priority }: { priority: Priority | null }) {
  if (!priority) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  return (
    <span
      className={cn(
        "justify-self-start rounded-md px-2.5 py-[3px] text-xs font-medium",
        priorityClass[priority],
      )}
    >
      {priority}
    </span>
  );
}

const pageButton = "rounded-md border px-3.5 py-2";

function PageLink({
  href,
  children,
}: {
  href: string | null;
  children: React.ReactNode;
}) {
  if (!href) {
    return (
      <button
        type="button"
        disabled
        className={cn(pageButton, "border-border text-muted-foreground/60")}
      >
        {children}
      </button>
    );
  }
  return (
    <Link
      href={href}
      className={cn(
        pageButton,
        "border-input bg-secondary text-foreground hover:bg-muted",
      )}
    >
      {children}
    </Link>
  );
}

function EmptyState({ label, priority }: { label: string; priority: string }) {
  const filters = [
    label && `Label: ${label}`,
    priority && `Priority: ${priority}`,
  ].filter(Boolean);

  return (
    <div className="flex flex-col items-start gap-2 rounded-xl border border-border bg-surface p-5 py-11">
      <span className="text-base font-semibold">
        {filters.length ? "No issues match these filters" : "No issues yet"}
      </span>
      {filters.length > 0 && (
        <>
          <span className="leading-normal text-muted-foreground">
            {filters.join(" · ")}
          </span>
          <Link
            href="/issues"
            className="mt-2 flex min-h-11 items-center rounded-lg border border-input px-[18px] font-medium hover:bg-muted"
          >
            Clear filters
          </Link>
        </>
      )}
    </div>
  );
}

const skeletonWidths = [
  "100%",
  "70%",
  "85%",
  "60%",
  "75%",
  "90%",
  "65%",
  "80%",
];

function IssuesSkeleton() {
  return (
    <>
      <Header />
      <div aria-hidden="true" className="h-[34px]" />
      <Table>
        <span className="sr-only">Loading issues…</span>
        {skeletonWidths.map((width) => (
          <div
            key={width}
            aria-hidden="true"
            className={cn(
              columns,
              "animate-pulse border-b border-border/60 py-3",
            )}
          >
            <div className="h-3 w-14 rounded bg-border" />
            <div className="h-3 rounded bg-border" style={{ width }} />
            <div className="h-[18px] w-12 rounded-full bg-muted" />
            <div className="h-[18px] w-12 rounded-md bg-muted" />
            <div className="h-3 w-12 rounded bg-border" />
          </div>
        ))}
      </Table>
    </>
  );
}
