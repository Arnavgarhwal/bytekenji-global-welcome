import { invokeAppFunction } from "@/lib/app-endpoints";
import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { readImageFile } from "./readImageFile";

type StaffRole = "staff" | "admin";
const emptyForm = { name: "", email: "", role: "staff" as StaffRole, designation: "", signature: "" };

type StaffPerson = {
  email: string;
  full_name: string | null;
  designation: string | null;
  role: StaffRole;
  accepted_at: string | null;
};

const StaffRow = ({ person }: { person: StaffPerson }) => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [fileKey, setFileKey] = useState(0);
  const [form, setForm] = useState({
    name: person.full_name ?? "",
    designation: person.designation ?? "",
    role: person.role,
    signature: "",
  });

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-staff"] }),
      queryClient.invalidateQueries({ queryKey: ["signatories"] }),
    ]);

  const startEditing = () => {
    setForm({
      name: person.full_name ?? "",
      designation: person.designation ?? "",
      role: person.role,
      signature: "",
    });
    setFileKey((key) => key + 1);
    setConfirmRemove(false);
    setEditing(true);
  };

  const save = useMutation({
    mutationFn: async () => {
      // An empty signature keeps the one already on file.
      const { error } = await supabase.rpc("update_staff", {
        p_email: person.email,
        p_full_name: form.name.trim(),
        p_designation: form.designation.trim(),
        p_role: form.role,
        p_signature: form.signature,
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      setEditing(false);
      await refresh();
      toast.success("Staff details updated.");
    },
    onError: (error: Error) => toast.error(error.message || "Could not update this staff member."),
  });

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("remove_staff", { p_email: person.email });
      if (error) throw error;
    },
    onSuccess: async () => {
      setConfirmRemove(false);
      await refresh();
      toast.success("Staff member removed. They can no longer open the admin area.");
    },
    onError: (error: Error) => toast.error(error.message || "Could not remove this staff member."),
  });

  const onSignature = async (file: File | undefined) => {
    if (!file) return setForm((current) => ({ ...current, signature: "" }));
    try {
      const signature = await readImageFile(file);
      setForm((current) => ({ ...current, signature }));
    } catch (error) {
      setFileKey((key) => key + 1);
      toast.error((error as Error).message);
    }
  };

  if (editing) {
    return (
      <li className="rounded-lg border border-primary/50 px-3 py-3 text-sm">
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <p className="text-xs text-muted-foreground">{person.email}</p>
          <div className="space-y-1.5">
            <Label htmlFor={`edit-name-${person.email}`}>Name</Label>
            <Input
              id={`edit-name-${person.email}`}
              required
              maxLength={120}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`edit-designation-${person.email}`}>Designation</Label>
            <Input
              id={`edit-designation-${person.email}`}
              maxLength={120}
              value={form.designation}
              onChange={(event) => setForm({ ...form, designation: event.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`edit-role-${person.email}`}>Role</Label>
            <Select
              value={form.role}
              onValueChange={(role) => setForm({ ...form, role: role as StaffRole })}
            >
              <SelectTrigger id={`edit-role-${person.email}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="staff">Staff — creates and manages documents</SelectItem>
                <SelectItem value="admin">
                  Administrator — also manages staff and templates
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`edit-signature-${person.email}`}>
              New signature{" "}
              <span className="font-normal text-muted-foreground">
                (optional, leave empty to keep the current one)
              </span>
            </Label>
            <Input
              key={fileKey}
              id={`edit-signature-${person.email}`}
              type="file"
              accept="image/png,image/jpeg"
              onChange={(event) => void onSignature(event.target.files?.[0])}
            />
            {form.signature && (
              <img
                src={form.signature}
                alt="New signature preview"
                className="h-12 rounded bg-white p-1"
              />
            )}
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save changes"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={save.isPending}
              onClick={() => setEditing(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="rounded-lg border border-border px-3 py-2 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">{person.full_name || person.email}</span>
        <span className="text-xs capitalize text-muted-foreground">
          {person.role === "admin" ? "Administrator" : "Staff"}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        {[person.designation, person.email].filter(Boolean).join(" · ")}
      </p>
      <p className="text-xs text-muted-foreground">
        {person.accepted_at ? "Account created" : "Waiting for account"}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant="outline" onClick={startEditing}>
          Edit
        </Button>
        {confirmRemove ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              {remove.isPending ? "Removing…" : "Confirm remove"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={remove.isPending}
              onClick={() => setConfirmRemove(false)}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={() => setConfirmRemove(true)}
          >
            Remove
          </Button>
        )}
      </div>
    </li>
  );
};

export const AddStaffSheet = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const [form, setForm] = useState(emptyForm);
  const [fileKey, setFileKey] = useState(0);
  const queryClient = useQueryClient();

  const staffQuery = useQuery({
    queryKey: ["admin-staff"],
    enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("staff_invitations")
        .select("email, full_name, designation, role, accepted_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  const addStaff = useMutation({
    mutationFn: async () => {
      const email = form.email.trim().toLowerCase();
      const { error } = await supabase.rpc("add_staff", {
        p_email: email,
        p_full_name: form.name.trim(),
        p_designation: form.designation.trim(),
        p_role: form.role,
        p_signature: form.signature,
      });
      if (error) throw error;
      // Sends the new staff member a link to choose their password.
      const { error: mailError } = await invokeAppFunction("request-password-reset", { body: { email } });
      return { emailSent: !mailError };
    },
    onSuccess: async ({ emailSent }) => {
      setForm(emptyForm);
      setFileKey((key) => key + 1);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-staff"] }),
        queryClient.invalidateQueries({ queryKey: ["signatories"] }),
      ]);
      if (emailSent) toast.success("Staff member added. A link to choose a password was emailed to them.");
      else toast.warning("Staff member added, but the email could not be sent. They can use “Reset your password” on the sign-in page.");
    },
    onError: (error: Error) => toast.error(error.message || "Could not add this staff member."),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    addStaff.mutate();
  };

  const onSignature = async (file: File | undefined) => {
    if (!file) return setForm((current) => ({ ...current, signature: "" }));
    try {
      const signature = await readImageFile(file);
      setForm((current) => ({ ...current, signature }));
    } catch (error) {
      setFileKey((key) => key + 1);
      toast.error((error as Error).message);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md" data-lenis-prevent>
        <SheetHeader>
          <SheetTitle>Manage staff</SheetTitle>
          <SheetDescription>Add people, edit their details or role, or remove their access. New staff get an email link to choose a password, then must set up Google Authenticator before any tool opens.</SheetDescription>
        </SheetHeader>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5"><Label htmlFor="staff-name">Name</Label><Input id="staff-name" required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="staff-email">Email</Label><Input id="staff-email" type="email" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-role">Role</Label>
            <Select value={form.role} onValueChange={(role) => setForm({ ...form, role: role as StaffRole })}>
              <SelectTrigger id="staff-role"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="staff">Staff — creates and manages documents</SelectItem>
                <SelectItem value="admin">Administrator — also manages staff and templates</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5"><Label htmlFor="staff-designation">Designation</Label><Input id="staff-designation" maxLength={120} placeholder="e.g. HR Manager" value={form.designation} onChange={(event) => setForm({ ...form, designation: event.target.value })} /></div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-signature">Signature <span className="font-normal text-muted-foreground">(optional, PNG or JPEG under 200 KB)</span></Label>
            <Input key={fileKey} id="staff-signature" type="file" accept="image/png,image/jpeg" onChange={(event) => void onSignature(event.target.files?.[0])} />
            {form.signature && <img src={form.signature} alt="Signature preview" className="h-12 rounded bg-white p-1" />}
          </div>
          <Button type="submit" className="w-full" disabled={addStaff.isPending}>{addStaff.isPending ? "Adding…" : "Add staff member"}</Button>
        </form>

        <div className="mt-8 border-t border-border pt-5">
          <h3 className="text-sm font-semibold">Staff</h3>
          {staffQuery.isLoading && <p className="mt-3 text-sm text-muted-foreground">Loading staff…</p>}
          {staffQuery.isError && <p role="alert" className="mt-3 text-sm text-destructive">Could not load the staff list.</p>}
          {staffQuery.data && staffQuery.data.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No staff added yet.</p>}
          <ul className="mt-3 space-y-2">
            {(staffQuery.data ?? []).map((person) => (
              <StaffRow key={person.email} person={person as StaffPerson} />
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
};
