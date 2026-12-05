"use client";

import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/shared/FormDialog";
import { EditEmployeeForm } from "./EditEmployeeForm";

export function EditEmployeeDialog({ employee, employees = [], canAssignManager = false }) {
  return (
    <FormDialog
      trigger={
        <Button variant="outline" size="sm">
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
      }
      title="Edit Employee"
      description="Update basic profile information."
    >
      {(close) => (
        <EditEmployeeForm
          employee={employee}
          employees={employees}
          canAssignManager={canAssignManager}
          onSuccess={close}
          onCancel={close}
        />
      )}
    </FormDialog>
  );
}
