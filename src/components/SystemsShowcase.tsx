import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Hospital, UsersRound, Banknote, Stethoscope, Smile, Headset, Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SystemModule {
  id: string;
  icon: LucideIcon;
  title: string;
  short: string;
  description: string;
  features: string[];
  tech: string[];
  kpis: { label: string; value: string }[];
  chartTitle: string;
  chart: number[];
  listTitle: string;
  rows: { name: string; detail: string; status: string }[];
}

const MODULES: SystemModule[] = [
  {
    id: "hospital",
    icon: Hospital,
    title: "Hospital Management System",
    short: "Patients, billing & wards",
    description: "Coordinate patient administration, appointments, billing, and hospital workflows in one system.",
    features: ["Patient registration & records", "Appointments and OPD queues", "Billing, invoices & insurance", "Ward, bed and staff roster"],
    tech: ["Role-based access", "Audit trail", "Cloud backups"],
    kpis: [{ label: "Admissions today", value: "128" }, { label: "Beds free", value: "42" }, { label: "Pending bills", value: "17" }],
    chartTitle: "Patient visits this week",
    chart: [48, 62, 55, 80, 72, 91, 66],
    listTitle: "Upcoming appointments",
    rows: [{ name: "A. Sharma", detail: "Cardiology · 10:30", status: "Confirmed" }, { name: "R. Iyer", detail: "Orthopedics · 11:15", status: "Waiting" }, { name: "M. Khan", detail: "General · 11:40", status: "Confirmed" }],
  },
  {
    id: "hr",
    icon: UsersRound,
    title: "HR Management System",
    short: "People, leave & attendance",
    description: "Simplify employee records, leave, attendance, and everyday human-resources operations.",
    features: ["Employee profiles & documents", "Leave requests and approvals", "Attendance and shift tracking", "Payroll-ready reports"],
    tech: ["Approval workflows", "Role-based access", "Export to Excel"],
    kpis: [{ label: "Employees", value: "236" }, { label: "On leave", value: "9" }, { label: "Open requests", value: "14" }],
    chartTitle: "Attendance this week",
    chart: [94, 96, 91, 95, 89, 72, 40],
    listTitle: "Leave requests",
    rows: [{ name: "P. Nair", detail: "Casual · 2 days", status: "Pending" }, { name: "S. Verma", detail: "Sick · 1 day", status: "Approved" }, { name: "D. Rao", detail: "Annual · 5 days", status: "Pending" }],
  },
  {
    id: "loan",
    icon: Banknote,
    title: "Loan Management System",
    short: "Applications & repayments",
    description: "Manage loan applications, repayments, and account workflows with a clear digital process.",
    features: ["Digital loan applications", "EMI schedules and reminders", "Repayment tracking", "Customer account ledger"],
    tech: ["Secure document upload", "Automated reminders", "Activity logs"],
    kpis: [{ label: "Active loans", value: "412" }, { label: "Due this week", value: "58" }, { label: "Applications", value: "23" }],
    chartTitle: "Repayments collected",
    chart: [30, 44, 38, 61, 57, 70, 83],
    listTitle: "Recent applications",
    rows: [{ name: "Loan #1042", detail: "₹2,50,000 · 24 mo", status: "In review" }, { name: "Loan #1041", detail: "₹80,000 · 12 mo", status: "Approved" }, { name: "Loan #1040", detail: "₹5,00,000 · 36 mo", status: "Documents" }],
  },
  {
    id: "clinic",
    icon: Stethoscope,
    title: "Clinic Management System",
    short: "Appointments & records",
    description: "Organize clinic appointments, patient records, and administrative tasks in one place.",
    features: ["Online appointment booking", "Visit notes & prescriptions", "Patient history timeline", "Daily clinic summary"],
    tech: ["Mobile friendly", "Role-based access", "Cloud backups"],
    kpis: [{ label: "Visits today", value: "36" }, { label: "Waiting", value: "5" }, { label: "Follow-ups", value: "11" }],
    chartTitle: "Visits per day",
    chart: [28, 34, 31, 40, 37, 45, 22],
    listTitle: "Today's queue",
    rows: [{ name: "K. Mehta", detail: "Check-up · 09:00", status: "Done" }, { name: "L. Das", detail: "Follow-up · 09:20", status: "In room" }, { name: "N. Joshi", detail: "New patient · 09:45", status: "Waiting" }],
  },
  {
    id: "dental",
    icon: Smile,
    title: "Dental Management System",
    short: "Chairs, treatments & recalls",
    description: "Keep dental appointments, patient information, and clinic operations organized.",
    features: ["Chair-wise appointment calendar", "Treatment plans and charts", "Recall and reminder messages", "Invoices & payment history"],
    tech: ["Image attachments", "Automated reminders", "Role-based access"],
    kpis: [{ label: "Appointments", value: "24" }, { label: "Treatments", value: "9" }, { label: "Recalls due", value: "13" }],
    chartTitle: "Treatments this week",
    chart: [12, 15, 11, 18, 16, 20, 7],
    listTitle: "Treatment plan",
    rows: [{ name: "Scaling & polishing", detail: "Chair 1 · 10:00", status: "Booked" }, { name: "Root canal · step 2", detail: "Chair 2 · 11:30", status: "In progress" }, { name: "Crown fitting", detail: "Chair 1 · 14:00", status: "Booked" }],
  },
  {
    id: "reception",
    icon: Headset,
    title: "Receptionist Management System",
    short: "Front desk & visitors",
    description: "Streamline front-desk check-ins, visitor records, and reception workflows.",
    features: ["Visitor check-in / check-out", "Appointment & walk-in desk", "Call and enquiry log", "Instant host notifications"],
    tech: ["QR / badge ready", "Real-time updates", "Visitor history"],
    kpis: [{ label: "Check-ins today", value: "74" }, { label: "On premises", value: "12" }, { label: "Enquiries", value: "31" }],
    chartTitle: "Visitors by hour",
    chart: [8, 22, 35, 28, 19, 31, 24],
    listTitle: "Visitor log",
    rows: [{ name: "T. Kulkarni", detail: "Meeting · Host: Admin", status: "Checked in" }, { name: "V. Patil", detail: "Delivery · Desk", status: "Checked out" }, { name: "F. Shaikh", detail: "Interview · HR", status: "Expected" }],
  },
];

const Mockup = ({ module }: { module: SystemModule }) => {
  const max = Math.max(...module.chart, 1);
  return (
    <div className="rounded-2xl border border-border bg-background/70 shadow-2xl overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
        <span className="ml-3 truncate rounded-md bg-background/60 px-3 py-0.5 text-xs text-muted-foreground">{module.title}</span>
      </div>
      <div className="grid grid-cols-[56px_1fr]">
        <div className="flex flex-col items-center gap-3 border-r border-border bg-secondary/30 py-4">
          <module.icon className="h-5 w-5 text-primary" />
          {[0, 1, 2, 3].map((i) => <span key={i} className="h-1.5 w-6 rounded-full bg-muted-foreground/25" />)}
        </div>
        <div className="space-y-4 p-4">
          <div className="grid grid-cols-3 gap-3">
            {module.kpis.map((kpi) => (
              <div key={kpi.label} className="rounded-xl border border-border bg-card/80 p-3">
                <p className="text-[11px] leading-tight text-muted-foreground">{kpi.label}</p>
                <p className="mt-1 font-display text-xl font-semibold text-primary">{kpi.value}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-border bg-card/80 p-3">
            <p className="text-xs font-medium">{module.chartTitle}</p>
            <div className="mt-3 flex h-24 items-end gap-2">
              {module.chart.map((value, i) => (
                <motion.div
                  key={i}
                  className="flex-1 rounded-t-md bg-linear-to-t from-primary/40 to-primary"
                  initial={{ height: 0 }}
                  animate={{ height: `${(value / max) * 100}%` }}
                  transition={{ duration: 0.5, delay: i * 0.05, ease: "easeOut" }}
                />
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card/80 p-3">
            <p className="text-xs font-medium">{module.listTitle}</p>
            <ul className="mt-2 divide-y divide-border">
              {module.rows.map((row) => (
                <li key={row.name} className="flex items-center justify-between gap-3 py-2 text-xs">
                  <span className="min-w-0"><span className="block truncate font-medium">{row.name}</span><span className="block truncate text-muted-foreground">{row.detail}</span></span>
                  <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] text-primary">{row.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SystemsShowcase = () => {
  const first = MODULES[0]!;
  const [activeId, setActiveId] = useState(first.id);
  const active = MODULES.find((m) => m.id === activeId) ?? first;

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div role="tablist" aria-label="Software modules" className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {MODULES.map((module) => {
          const selected = module.id === activeId;
          return (
            <button
              key={module.id}
              type="button"
              role="tab"
              id={`system-tab-${module.id}`}
              aria-selected={selected}
              aria-controls="system-preview"
              onMouseEnter={() => setActiveId(module.id)}
              onFocus={() => setActiveId(module.id)}
              onClick={() => setActiveId(module.id)}
              className={cn(
                "group flex shrink-0 items-center gap-3 rounded-xl border p-4 text-left transition-all duration-300 lg:shrink",
                selected ? "border-primary/60 bg-primary/10 shadow-lg lg:translate-x-1" : "border-border bg-card/80 hover:border-primary/40",
              )}
            >
              <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors", selected ? "bg-primary text-primary-foreground" : "bg-secondary text-primary")}>
                <module.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block whitespace-nowrap font-display text-sm font-semibold lg:whitespace-normal">{module.title.replace(" Management System", "")}</span>
                <span className="block whitespace-nowrap text-xs text-muted-foreground lg:whitespace-normal">{module.short}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div id="system-preview" role="tabpanel" aria-labelledby={`system-tab-${active.id}`} className="rounded-3xl border border-border bg-card/60 p-5 backdrop-blur-sm md:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
          >
            <Mockup module={active} />
            <div>
              <h3 className="font-display text-2xl font-bold">{active.title}</h3>
              <p className="mt-2 text-muted-foreground">{active.description}</p>
              <ul className="mt-5 space-y-3">
                {active.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20"><Check className="h-3 w-3 text-primary" /></span>
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {active.kpis.map((kpi) => (
                  <div key={kpi.label} className="rounded-xl border border-border bg-background/60 p-3 text-center">
                    <p className="font-display text-xl font-semibold text-primary">{kpi.value}</p>
                    <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{kpi.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {active.tech.map((item) => <span key={item} className="rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs text-muted-foreground">{item}</span>)}
              </div>
              <p className="mt-4 text-[11px] text-muted-foreground/70">Illustrative preview with sample data.</p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
