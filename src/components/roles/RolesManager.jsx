"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  KeyRound,
  Lock,
  MoreHorizontal,
  Pencil,
  Plus,
  Power,
  PowerOff,
  Shield,
  TriangleAlertIcon,
  Users,
} from "lucide-react";

import { createRoleAction } from "@/actions/role/create-role.action";
import { updateRoleAction } from "@/actions/role/update-role.action";
import { updateRolePermissionsAction } from "@/actions/role/update-role-permissions.action";
import { updateRoleStatusAction } from "@/actions/role/update-role-status.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { STAFF_ROLES } from "@/middleware/role";

const SUPER_ADMIN_CODE = "SUPER_ADMIN";

/**
 * Add (no `role` prop) or Edit (`role` prop) a Role. Code is set once at
 * creation, never editable.
 *
 * Opens itself when given a `trigger` (self-contained, e.g. "Add Role").
 * Pass `open`/`onOpenChange` instead to control it externally — needed when
 * launching it from inside a DropdownMenuItem, since nesting a Dialog's own
 * trigger inside a menu item breaks the menu's focus handling.
 */
function RoleDialog({ role, trigger, open: controlledOpen, onOpenChange: setControlledOpen }) {
  const isEdit = !!role;
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? setControlledOpen : setInternalOpen;
  const [code, setCode] = useState(role?.code ?? "");
  const [displayName, setDisplayName] = useState(role?.displayName ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function reset() {
    setCode(role?.code ?? "");
    setDisplayName(role?.displayName ?? "");
    setDescription(role?.description ?? "");
    setError("");
  }

  function handleSave() {
    startTransition(async () => {
      const result = isEdit
        ? await updateRoleAction(role.id, { displayName, description })
        : await createRoleAction({ code: code.toUpperCase(), displayName, description });

      if (result.success) {
        setOpen(false);
        reset();
        setTimeout(() => toast.success(result.message), 150);
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      {!isControlled && (
        <DialogTrigger asChild>
          {trigger ?? (
            <Button type="button">
              <Plus className="h-4 w-4" />
              Add Role
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Role" : "Add Role"}</DialogTitle>
          <DialogDescription>
            {isEdit ? `Update "${role.displayName}".` : "Add a new staff role."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!isEdit && (
            <div className="space-y-1.5">
              <Label htmlFor="role-code">Code</Label>
              <Input
                id="role-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. SUPPORT"
              />
              <p className="text-xs text-muted-foreground">
                UPPER_SNAKE_CASE, e.g. SUPPORT. Can&apos;t be changed after creation.
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="role-name">Display Name</Label>
            <Input
              id="role-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Support"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="role-desc">Description (optional)</Label>
            <Textarea
              id="role-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this role is for"
            />
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isPending || !displayName.trim() || (!isEdit && !code.trim())}
            className="w-full sm:w-auto"
          >
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Add Role"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Assign which Permissions a Role has, via checkboxes against the master Permission list. */
function PermissionsDialog({ role, permissions, trigger }) {
  const isSuperAdmin = role.code === SUPER_ADMIN_CODE;
  const allIds = permissions.map((p) => p.id);
  const currentIds = isSuperAdmin ? allIds : role.permissions.map((p) => p.permissionId);
  const [open, setOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState(currentIds);
  const [isPending, startTransition] = useTransition();

  function toggle(permissionId) {
    if (isSuperAdmin) return;
    setSelectedIds((prev) =>
      prev.includes(permissionId) ? prev.filter((id) => id !== permissionId) : [...prev, permissionId]
    );
  }

  function handleSave() {
    startTransition(async () => {
      const result = await updateRolePermissionsAction(role.id, selectedIds);
      if (result.success) {
        setOpen(false);
        setTimeout(() => toast.success(result.message), 150);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSelectedIds(currentIds);
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button type="button" variant="outline" size="sm">
            <KeyRound className="h-4 w-4" />
            Permissions
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <KeyRound className="size-4.5" />
            </div>
            <div>
              <DialogTitle>Permissions</DialogTitle>
              <DialogDescription>For {role.displayName}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isSuperAdmin ? (
          <Alert>
            <Lock />
            <AlertDescription>
              Super Admin always has every permission — this can&apos;t be changed, including by a Super Admin themself.
            </AlertDescription>
          </Alert>
        ) : (
          <p className="text-xs text-muted-foreground">
            Not enforced anywhere yet — the app doesn&apos;t check these. See the role-permission docs for why.
          </p>
        )}

        <div className="max-h-[50vh] space-y-1 overflow-y-auto rounded-lg border p-1.5">
          {permissions.map((permission) => {
            const checked = selectedIds.includes(permission.id);
            return (
              <label
                key={permission.id}
                htmlFor={`perm-${role.id}-${permission.id}`}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-md p-2.5 transition-colors",
                  isSuperAdmin ? "cursor-not-allowed opacity-70" : "hover:bg-muted/60",
                  checked && !isSuperAdmin && "bg-primary/5"
                )}
              >
                <Checkbox
                  id={`perm-${role.id}-${permission.id}`}
                  checked={checked}
                  disabled={isSuperAdmin}
                  onCheckedChange={() => toggle(permission.id)}
                  className="mt-0.5"
                />
                <span className="flex-1 space-y-0.5">
                  <span className="block text-sm font-medium text-foreground">{permission.displayName}</span>
                  {permission.description && (
                    <span className="block text-xs text-muted-foreground">{permission.description}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
            {isSuperAdmin ? "Close" : "Cancel"}
          </Button>
          {!isSuperAdmin && (
            <Button type="button" onClick={handleSave} disabled={isPending} className="w-full sm:w-auto">
              {isPending ? "Saving..." : "Save Permissions"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function RolesManager({ roles, permissions }) {
  const [statusTarget, setStatusTarget] = useState(null); // { id, displayName, nextActive }
  const [editTarget, setEditTarget] = useState(null); // role being edited, or null
  const [isTogglingStatus, startStatusTransition] = useTransition();

  function handleStatusConfirm() {
    if (!statusTarget) return;
    startStatusTransition(async () => {
      const result = await updateRoleStatusAction(statusTarget.id, statusTarget.nextActive);

      setStatusTarget(null);
      setTimeout(() => {
        if (result.success) toast.success(result.message);
        else toast.error(result.message);
      }, 150);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{roles.length}</span> role(s) total
        </p>
        <RoleDialog />
      </div>

      {roles.length === 0 ? (
        <EmptyState icon={<Shield className="size-5" />} title="No roles yet" description="Add the first role to get started." />
      ) : (
        <div className="space-y-3">
          {roles.map((role) => {
            const isSuperAdmin = role.code === SUPER_ADMIN_CODE;
            const isStaffRole = STAFF_ROLES.includes(role.code);
            const permissionCount = isSuperAdmin ? permissions.length : role.permissions.length;

            return (
              <div
                key={role.id}
                className="group flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={cn(
                      "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg",
                      isSuperAdmin ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {isSuperAdmin ? <Shield className="size-5" /> : <Shield className="size-4.5" />}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold">{role.displayName}</span>
                      <Badge variant="secondary" className="rounded-full font-mono text-[11px] font-normal">
                        {role.code}
                      </Badge>
                      <StatusBadge status={role.isActive ? "Active" : "Inactive"} />
                    </div>

                    {role.description && (
                      <p className="max-w-xl text-sm text-muted-foreground">{role.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5" />
                        {role._count.users} user{role._count.users === 1 ? "" : "s"}
                      </span>
                      {isStaffRole ? (
                        <span className="inline-flex items-center gap-1">
                          {isSuperAdmin ? <Lock className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
                          {permissionCount} permission{permissionCount === 1 ? "" : "s"}
                          {isSuperAdmin && " (all)"}
                        </span>
                      ) : (
                        <span>Self-service role — no manage-panel permissions</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {isStaffRole && <PermissionsDialog role={role} permissions={permissions} />}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditTarget(role)}>
                        <Pencil className="h-4 w-4" />
                        Edit Role
                      </DropdownMenuItem>
                      {!(isSuperAdmin && role.isActive) && (
                        <DropdownMenuItem
                          variant={role.isActive ? "destructive" : undefined}
                          onClick={() =>
                            setStatusTarget({ id: role.id, displayName: role.displayName, nextActive: !role.isActive })
                          }
                        >
                          {role.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                          {role.isActive ? "Deactivate" : "Activate"}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!statusTarget}
        onOpenChange={(next) => !next && setStatusTarget(null)}
        title={statusTarget?.nextActive ? "Activate this role?" : "Deactivate this role?"}
        description={
          statusTarget
            ? statusTarget.nextActive
              ? `"${statusTarget.displayName}" will show as active again. This doesn't change who already has it.`
              : `"${statusTarget.displayName}" will show as inactive. Users who already have this role keep it — deactivating doesn't remove it from anyone.`
            : undefined
        }
        confirmLabel={isTogglingStatus ? "Saving..." : statusTarget?.nextActive ? "Activate" : "Deactivate"}
        variant={statusTarget?.nextActive ? "default" : "destructive"}
        onConfirm={handleStatusConfirm}
      />

      {editTarget && (
        <RoleDialog
          key={editTarget.id}
          role={editTarget}
          open={!!editTarget}
          onOpenChange={(next) => !next && setEditTarget(null)}
        />
      )}
    </div>
  );
}
