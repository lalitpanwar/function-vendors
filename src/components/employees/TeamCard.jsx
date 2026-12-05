"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { UserPlus, X } from "lucide-react";
import { ROUTES } from "@/lib/routes";

import {
  assignEmployeesToManagerAction,
  removeEmployeeFromManagerAction,
} from "@/actions/office-user/assign-employee-manager.action";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Label } from "@/components/ui/label";
import { getInitials } from "@/lib/utils";
import { useSmoothRemove } from "@/hooks/use-smooth-remove";
import { cn } from "@/lib/utils";

export function TeamCard({ manager, allEmployees, canAssignManager }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(new Set());
  const [isPending, startTransition] = useTransition();
  const { remove, isRemoved, fadeClass } = useSmoothRemove();

  const teamMemberIds = new Set(manager.teamMembers.map((m) => m.id));
  // Only active staff can be added — someone on leave/suspended/terminated
  // shouldn't be pulled onto a team while they can't even sign in.
  const candidates = allEmployees.filter(
    (e) => e.id !== manager.id && !teamMemberIds.has(e.id) && e.status === "ACTIVE"
  );

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleAdd() {
    startTransition(async () => {
      const result = await assignEmployeesToManagerAction(manager.id, [...selected]);
      if (result.success) {
        toast.success(result.message);
        setOpen(false);
        setSelected(new Set());
      } else {
        toast.error(result.message);
      }
    });
  }

  function handleRemove(employeeId) {
    remove(employeeId, () => removeEmployeeFromManagerAction(employeeId, manager.id), {
      onSuccess: (result) => toast.success(result.message),
      onError: (result) => toast.error(result?.message || "Something went wrong."),
    });
  }

  const teamMembers = manager.teamMembers.filter((member) => !isRemoved(member.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {teamMembers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No team members yet.</p>
        ) : (
          teamMembers.map((member) => (
            <div
              key={member.id}
              className={cn(
                "flex items-center gap-2 rounded-lg border py-1.5 pr-2 pl-1.5 transition-all duration-200",
                fadeClass(member.id)
              )}
            >
              <Link href={ROUTES.manage.employeeDetail(member.id)} className="flex items-center gap-2 hover:underline">
                <Avatar className="size-7">
                  {member.user?.avatarUrl ? <AvatarImage src={member.user.avatarUrl} alt={member.user?.name} /> : null}
                  <AvatarFallback className="text-xs">{getInitials(member.user?.name)}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{member.user?.name}</span>
              </Link>
              {canAssignManager && (
                <button
                  type="button"
                  onClick={() => handleRemove(member.id)}
                  aria-label={`Remove ${member.user?.name || "member"} from team`}
                  className="rounded-full p-0.5 hover:bg-muted"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {canAssignManager && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <UserPlus className="h-4 w-4" />
              Add Team Member
            </Button>
          </DialogTrigger>
          <DialogContent onInteractOutside={(e) => e.preventDefault()}>
            <DialogHeader>
              <DialogTitle>Add Team Member</DialogTitle>
              <DialogDescription>
                Select employees to report to {manager.user?.name}. This changes their current manager.
              </DialogDescription>
            </DialogHeader>

            <div className="max-h-72 space-y-2 overflow-y-auto">
              {candidates.length === 0 ? (
                <p className="text-sm text-muted-foreground">No other employees available.</p>
              ) : (
                candidates.map((candidate) => (
                  <div key={candidate.id} className="flex items-center gap-2">
                    <Checkbox
                      id={`candidate-${candidate.id}`}
                      checked={selected.has(candidate.id)}
                      onCheckedChange={() => toggle(candidate.id)}
                    />
                    <Label htmlFor={`candidate-${candidate.id}`} className="font-normal">
                      {candidate.user?.name || candidate.employeeCode}
                    </Label>
                  </div>
                ))
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleAdd}
                disabled={isPending || selected.size === 0}
                className="w-full sm:w-auto"
              >
                {isPending ? "Adding..." : "Add to Team"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
