import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Search, Sparkles, Phone, Clock, ThumbsUp, AlertTriangle, Download } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumen QA — AI Quality Control for Customer Service" },
      { name: "description", content: "AI-powered monitoring and evaluation of customer service agents. Track CSAT, QA scores, and KPIs across your team." },
      { property: "og:title", content: "Lumen QA — AI Quality Control for Customer Service" },
      { property: "og:description", content: "AI-powered monitoring and evaluation of customer service agents." },
    ],
  }),
  component: Dashboard,
});

type Agent = {
  id: string;
  name: string;
  role: string;
  location: string;
  calls: number;
  avgHandleTime: string;
  csat: number;
  qaScore: number;
  sentiment: number;
  trend: number;
  lastEval: string;
  status: "On track" | "Needs coaching" | "Top performer" | "At risk";
};

const agents: Agent[] = [
  { id: "A-1042", name: "Amelia Hart", role: "Senior Agent", location: "Austin, TX", calls: 184, avgHandleTime: "4m 12s", csat: 94, qaScore: 96, sentiment: 89, trend: 3.2, lastEval: "2 days ago", status: "Top performer" },
  { id: "A-1043", name: "Marcus Chen", role: "Agent II", location: "Remote — CA", calls: 167, avgHandleTime: "5m 02s", csat: 88, qaScore: 91, sentiment: 84, trend: 1.4, lastEval: "1 day ago", status: "On track" },
  { id: "A-1044", name: "Priya Natarajan", role: "Team Lead", location: "London, UK", calls: 142, avgHandleTime: "4m 48s", csat: 92, qaScore: 94, sentiment: 90, trend: 2.1, lastEval: "Today", status: "Top performer" },
  { id: "A-1045", name: "Diego Alvarez", role: "Agent I", location: "Mexico City", calls: 201, avgHandleTime: "6m 18s", csat: 74, qaScore: 71, sentiment: 68, trend: -4.5, lastEval: "3 days ago", status: "Needs coaching" },
  { id: "A-1046", name: "Sofia Rossi", role: "Agent II", location: "Milan, IT", calls: 158, avgHandleTime: "4m 55s", csat: 86, qaScore: 88, sentiment: 82, trend: 0.6, lastEval: "5 days ago", status: "On track" },
  { id: "A-1047", name: "Jordan Webb", role: "Agent I", location: "Remote — NY", calls: 132, avgHandleTime: "7m 04s", csat: 61, qaScore: 64, sentiment: 58, trend: -8.1, lastEval: "1 week ago", status: "At risk" },
  { id: "A-1048", name: "Hana Suzuki", role: "Senior Agent", location: "Tokyo, JP", calls: 176, avgHandleTime: "4m 30s", csat: 91, qaScore: 93, sentiment: 88, trend: 1.9, lastEval: "Yesterday", status: "On track" },
  { id: "A-1049", name: "Liam O'Connor", role: "Agent II", location: "Dublin, IE", calls: 149, avgHandleTime: "5m 22s", csat: 83, qaScore: 80, sentiment: 79, trend: -1.2, lastEval: "4 days ago", status: "On track" },
];

const stats = [
  { label: "Calls evaluated (7d)", value: "1,329", delta: 8.4, icon: Phone },
  { label: "Avg. QA score", value: "87.1", delta: 2.1, icon: Sparkles },
  { label: "Avg. CSAT", value: "85.4%", delta: 1.3, icon: ThumbsUp },
  { label: "Avg. handle time", value: "5m 14s", delta: -3.6, icon: Clock },
];

const alerts = [
  { agent: "Jordan Webb", note: "CSAT dropped 12 pts this week. Recurring de-escalation issues.", severity: "high" as const },
  { agent: "Diego Alvarez", note: "AHT trending up. AI flagged 6 calls with policy gaps.", severity: "medium" as const },
  { agent: "Liam O'Connor", note: "Sentiment dip on billing calls. Coaching recommended.", severity: "low" as const },
];

function statusClass(s: Agent["status"]) {
  switch (s) {
    case "Top performer": return "bg-foreground text-background";
    case "On track": return "bg-muted text-foreground";
    case "Needs coaching": return "bg-accent text-foreground border border-border";
    case "At risk": return "bg-background text-foreground border border-foreground";
  }
}

function scoreColor(n: number) {
  if (n >= 90) return "text-foreground font-semibold";
  if (n >= 80) return "text-foreground";
  if (n >= 70) return "text-muted-foreground";
  return "text-destructive";
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportAgents(data: Agent[]) {
  const headers = ["ID", "Name", "Role", "Location", "Calls", "AHT", "CSAT", "QA Score", "Sentiment", "Trend", "Last Eval", "Status"];
  const rows = data.map((a) => [
    a.id, a.name, a.role, a.location, a.calls, a.avgHandleTime, a.csat, a.qaScore, a.sentiment, `${a.trend}%`, a.lastEval, a.status,
  ]);
  downloadCsv(`agents-${new Date().toISOString().slice(0, 10)}.csv`, [headers, ...rows]);
}

function exportTeamPerformance(agentData: Agent[]) {
  const headers = ["Metric", "Value", "Unit"];
  const totalCalls = agentData.reduce((s, a) => s + a.calls, 0);
  const avgCsat = (agentData.reduce((s, a) => s + a.csat, 0) / agentData.length).toFixed(1);
  const avgQa = (agentData.reduce((s, a) => s + a.qaScore, 0) / agentData.length).toFixed(1);
  const avgSentiment = (agentData.reduce((s, a) => s + a.sentiment, 0) / agentData.length).toFixed(1);
  const avgTrend = (agentData.reduce((s, a) => s + a.trend, 0) / agentData.length).toFixed(1);
  const topPerformers = agentData.filter((a) => a.status === "Top performer").length;
  const needsCoaching = agentData.filter((a) => a.status === "Needs coaching").length;
  const atRisk = agentData.filter((a) => a.status === "At risk").length;
  const onTrack = agentData.filter((a) => a.status === "On track").length;
  const rows = [
    ["Total calls evaluated (7d)", totalCalls, "calls"],
    ["Average CSAT", avgCsat, "score"],
    ["Average QA Score", avgQa, "score"],
    ["Average Sentiment", avgSentiment, "score"],
    ["Average Trend", avgTrend, "%"],
    ["Top performers", topPerformers, "agents"],
    ["On track", onTrack, "agents"],
    ["Needs coaching", needsCoaching, "agents"],
    ["At risk", atRisk, "agents"],
    ["Total agents", agentData.length, "agents"],
  ];
  downloadCsv(`team-performance-${new Date().toISOString().slice(0, 10)}.csv`, [headers, ...rows]);
}

function Dashboard() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | Agent["status"]>("all");

  const filtered = useMemo(() => {
    return agents.filter((a) => {
      const matchesQ = `${a.name} ${a.role} ${a.location}`.toLowerCase().includes(query.toLowerCase());
      const matchesF = filter === "all" || a.status === filter;
      return matchesQ && matchesF;
    });
  }, [query, filter]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md bg-foreground" />
            <div>
              <div className="text-sm font-semibold tracking-tight">Lumen QA</div>
              <div className="text-xs text-muted-foreground">AI Quality Control · Customer Service</div>
            </div>
          </div>
          <nav className="hidden gap-6 text-sm text-muted-foreground md:flex">
            <a className="text-foreground" href="#">Dashboard</a>
            <a href="#">Evaluations</a>
            <a href="#">Calls</a>
            <a href="#">Coaching</a>
            <a href="#">Settings</a>
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground md:inline">Acme Support · Q2 2026</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-xs font-medium text-background">RM</div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Team performance</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Last 7 days · 24 agents monitored · Updated 4 min ago
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportAgents(agents)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm hover:bg-muted"
            >
              <Download className="h-3.5 w-3.5" /> Export agents
            </button>
            <button
              onClick={() => exportTeamPerformance(agents)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm hover:bg-muted"
            >
              <Download className="h-3.5 w-3.5" /> Export team
            </button>
            <button className="rounded-md bg-foreground px-3 py-1.5 text-sm text-background hover:opacity-90">Run AI evaluation</button>
          </div>
        </div>

        {/* Stats */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            const positive = s.delta >= 0;
            return (
              <div key={s.label} className="rounded-lg border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</span>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-3xl font-semibold tracking-tight">{s.value}</span>
                  <span className={`flex items-center gap-1 text-xs ${positive ? "text-foreground" : "text-destructive"}`}>
                    {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {Math.abs(s.delta)}%
                  </span>
                </div>
              </div>
            );
          })}
        </section>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Table */}
          <section className="lg:col-span-2 rounded-lg border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
              <div>
                <h2 className="text-sm font-semibold">Agents</h2>
                <p className="text-xs text-muted-foreground">AI-scored across QA, CSAT and sentiment</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search agent, location…"
                    className="h-8 w-56 rounded-md border border-border bg-background pl-8 pr-2 text-sm outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
                  />
                </div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as typeof filter)}
                  className="h-8 rounded-md border border-border bg-background px-2 text-sm outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="all">All statuses</option>
                  <option value="Top performer">Top performer</option>
                  <option value="On track">On track</option>
                  <option value="Needs coaching">Needs coaching</option>
                  <option value="At risk">At risk</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Agent</th>
                    <th className="px-4 py-3 text-left font-medium">Role</th>
                    <th className="px-4 py-3 text-left font-medium">Location</th>
                    <th className="px-4 py-3 text-right font-medium">Calls</th>
                    <th className="px-4 py-3 text-right font-medium">AHT</th>
                    <th className="px-4 py-3 text-right font-medium">CSAT</th>
                    <th className="px-4 py-3 text-right font-medium">QA</th>
                    <th className="px-4 py-3 text-right font-medium">Sentiment</th>
                    <th className="px-4 py-3 text-right font-medium">Trend</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => (
                    <tr key={a.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-medium">
                            {a.name.split(" ").map((n) => n[0]).join("")}
                          </div>
                          <div>
                            <div className="font-medium">{a.name}</div>
                            <div className="text-xs text-muted-foreground">{a.id} · eval {a.lastEval}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{a.role}</td>
                      <td className="px-4 py-3 text-muted-foreground">{a.location}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{a.calls}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{a.avgHandleTime}</td>
                      <td className={`px-4 py-3 text-right tabular-nums ${scoreColor(a.csat)}`}>{a.csat}</td>
                      <td className={`px-4 py-3 text-right tabular-nums ${scoreColor(a.qaScore)}`}>{a.qaScore}</td>
                      <td className={`px-4 py-3 text-right tabular-nums ${scoreColor(a.sentiment)}`}>{a.sentiment}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <span className={`inline-flex items-center gap-0.5 text-xs ${a.trend >= 0 ? "text-foreground" : "text-destructive"}`}>
                          {a.trend >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                          {Math.abs(a.trend)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusClass(a.status)}`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={10} className="px-4 py-10 text-center text-sm text-muted-foreground">No agents match your filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Side column */}
          <aside className="space-y-6">
            <section className="rounded-lg border border-border bg-card">
              <div className="border-b border-border p-4">
                <h2 className="text-sm font-semibold">AI alerts</h2>
                <p className="text-xs text-muted-foreground">Surfaced from the last 200 calls</p>
              </div>
              <ul className="divide-y divide-border">
                {alerts.map((a, i) => (
                  <li key={i} className="flex items-start gap-3 p-4">
                    <AlertTriangle className={`mt-0.5 h-4 w-4 ${a.severity === "high" ? "text-destructive" : "text-muted-foreground"}`} />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{a.agent}</div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{a.note}</p>
                    </div>
                    <button className="text-xs text-muted-foreground underline-offset-2 hover:underline">Review</button>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <h2 className="text-sm font-semibold">QA score distribution</h2>
              <p className="text-xs text-muted-foreground">Last 7 days</p>
              <div className="mt-4 flex h-32 items-end gap-1.5">
                {[34, 48, 62, 71, 80, 86, 92, 88, 76, 64, 52, 40].map((v, i) => (
                  <div key={i} className="flex-1 rounded-sm bg-foreground/80" style={{ height: `${v}%` }} />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[10px] uppercase tracking-wide text-muted-foreground">
                <span>50</span><span>60</span><span>70</span><span>80</span><span>90</span><span>100</span>
              </div>
            </section>
          </aside>
        </div>

        <footer className="mt-10 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
          <span>© 2026 Lumen QA · Internal preview</span>
          <span>Mock data · Pipeline pending</span>
        </footer>
      </main>
    </div>
  );
}
