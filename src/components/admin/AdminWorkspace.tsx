import { Submissions } from "./Submissions";
import { ExportExcelButton } from "./ExportExcelButton";
import { useState } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { Award, FileSignature, KeyRound, LayoutDashboard, LayoutTemplate, LogOut, Plus, ScrollText, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { DOC_TYPES, DOC_TYPE_ORDER, STATUS_LABELS, isDocType, type DocType } from "@/lib/documents/config";
import { AddStaffSheet } from "./AddStaffSheet";
import { DocumentGenerator } from "./DocumentGenerator";
import { TemplatesManager } from "./TemplatesManager";

type View = "dashboard" | "templates" | DocType;

const NAV: { view: View; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean }[] = [
  { view: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { view: "offer_letter", label: "Offer letters", icon: FileSignature },
  { view: "completion_certificate", label: "Certificates", icon: Award },
  { view: "letter_of_recommendation", label: "Recommendation letters", icon: ScrollText },
  { view: "templates", label: "Templates", icon: LayoutTemplate, adminOnly: true },
];

const TYPE_TABS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "offer_letter", label: "Offer letters" },
  { value: "completion_certificate", label: "Certificates" },
  { value: "letter_of_recommendation", label: "LOR" },
];

const Dashboard = ({ onOpen, isAdmin }: { onOpen: (view: View) => void; isAdmin?: boolean }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const typeParam = searchParams.get("type");
  const typeFilter = isDocType(typeParam) ? typeParam : "all";

  const statsQuery = useQuery({
    queryKey: ["document-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("document_stats");
      if (error) throw error;
      return data ?? [];
    },
  });

  const recentQuery = useQuery({
    queryKey: ["documents", "recent", typeFilter],
    queryFn: async () => {
      let query = supabase
        .from("internship_documents")
        .select("id, reference_no, recipient_name, doc_type, status, created_at")
        .order("created_at", { ascending: false })
        .order("id")
        .limit(10);
      if (typeFilter !== "all") query = query.eq("doc_type", typeFilter);
      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
  });

  const sum = (match: (row: { doc_type: string; status: string }) => boolean) =>
    (statsQuery.data ?? []).filter(match).reduce((total, row) => total + Number(row.total), 0);
  const kpis = [
    { label: "Total documents", value: sum(() => true) },
    { label: "Issued", value: sum((row) => row.status === "issued") },
    { label: "Drafts", value: sum((row) => row.status === "draft") },
    { label: "Certificates issued", value: sum((row) => row.status === "issued" && row.doc_type === "completion_certificate") },
  ];

  return (
    <div className="space-y-6">
      {isAdmin && <div className="flex justify-end"><ExportExcelButton /></div>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">{kpi.label}</p>
            <p className="mt-1 font-display text-2xl font-semibold" data-testid={`kpi-${kpi.label}`}>{statsQuery.isLoading ? "…" : statsQuery.isError ? "—" : kpi.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Recent documents</h2>
          <Tabs value={typeFilter} onValueChange={(value) => setSearchParams((previous) => { const params = new URLSearchParams(previous); if (value === "all") params.delete("type"); else params.set("type", value); return params; })}>
            <TabsList>{TYPE_TABS.map((tab) => <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>)}</TabsList>
          </Tabs>
        </div>
        {recentQuery.isLoading && <p className="mt-4 text-sm text-muted-foreground">Loading…</p>}
        {recentQuery.isError && <p role="alert" className="mt-4 text-sm text-destructive">Could not load documents. Refresh and try again.</p>}
        {recentQuery.data?.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No documents yet. Choose a document type on the left to create one.</p>}
        {(recentQuery.data?.length ?? 0) > 0 && (
          <div className="mt-4 overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Recipient</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead><TableHead>Created</TableHead></TableRow></TableHeader>
              <TableBody>
                {recentQuery.data!.map((row) => (
                  <TableRow key={row.id} className="cursor-pointer" onClick={() => onOpen(row.doc_type)}>
                    <TableCell className="whitespace-nowrap font-mono text-xs">{row.reference_no}</TableCell>
                    <TableCell>{row.recipient_name}</TableCell>
                    <TableCell className="whitespace-nowrap">{DOC_TYPES[row.doc_type].label}</TableCell>
                    <TableCell><Badge variant={row.status === "issued" ? "default" : "secondary"}>{STATUS_LABELS[row.status]}</Badge></TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{new Date(row.created_at).toLocaleDateString("en-GB")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
};

interface Props {
  userEmail: string;
  role: "admin" | "staff";
  onSignOut: () => void;
  onRegenerateCodes: () => void;
}

export const AdminWorkspace = ({ userEmail, role, onSignOut, onRegenerateCodes }: Props) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [staffOpen, setStaffOpen] = useState(false);
  const isAdmin = role === "admin";
  const nav = NAV.filter((item) => !item.adminOnly || isAdmin);
  const requested = searchParams.get("view");
  const view: View = nav.find((item) => item.view === requested)?.view ?? "dashboard";
  const title = nav.find((item) => item.view === view)!.label;
  // Each view keeps its own filters, so switching view starts them fresh.
  const openView = (next: View) => setSearchParams(() => (next === "dashboard" ? new URLSearchParams() : new URLSearchParams({ view: next })));

  return (
    <div className="min-h-screen bg-background text-foreground md:grid md:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-card md:min-h-screen md:border-b-0 md:border-r">
        <div className="px-5 pb-2 pt-5">
          <p className="font-display text-lg font-bold">ByteKenji</p>
          <p className="text-xs text-muted-foreground">Admin workspace</p>
        </div>
        <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pt-3">
          {nav.map((item) => (
            <button
              key={item.view}
              type="button"
              aria-current={view === item.view ? "page" : undefined}
              onClick={() => openView(item.view)}
              className={cn("flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors", view === item.view ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
            >
              <item.icon className="h-4 w-4" /> {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-background/95 px-5 py-3 backdrop-blur">
          <h1 className="font-display text-xl font-semibold">{title}</h1>
          <div className="flex items-center gap-2">
            {isAdmin && <Button size="sm" onClick={() => setStaffOpen(true)}><Plus className="mr-1 h-4 w-4" /> Manage Staff</Button>}
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline" size="icon" aria-label="Account menu"><UserRound className="h-4 w-4" /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="font-normal"><p className="truncate text-sm font-medium">{userEmail}</p><p className="text-xs text-muted-foreground">{isAdmin ? "Administrator" : "Staff"} · MFA verified</p></DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onRegenerateCodes}><KeyRound className="mr-2 h-4 w-4" /> New recovery codes</DropdownMenuItem>
                <DropdownMenuItem onSelect={onSignOut}><LogOut className="mr-2 h-4 w-4" /> Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="p-5">
          {view === "dashboard" && <><Dashboard onOpen={openView} isAdmin={isAdmin} />{isAdmin && <Submissions />}</>}
          {DOC_TYPE_ORDER.includes(view as DocType) && <DocumentGenerator key={view} docType={view as DocType} isAdmin={isAdmin} />}
          {view === "templates" && isAdmin && <TemplatesManager />}
        </main>
      </div>
      {isAdmin && <AddStaffSheet open={staffOpen} onOpenChange={setStaffOpen} />}
    </div>
  );
};
