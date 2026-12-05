"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/shared/FormDialog";
import CreateEmployeeForm from "./CreateEmployeeForm";

export function AddEmployeeDialog({ employees = [], canAssignManager = false }) {
  return (
    <FormDialog
      trigger={
        <Button>
          <Plus className="h-4 w-4" />
          Add Employee
        </Button>
      }
      title="Add Employee"
      description="Create a new office staff account."
    >
      {(close) => (
        <CreateEmployeeForm
          employees={employees}
          canAssignManager={canAssignManager}
          onSuccess={close}
          onCancel={close}
        />
      )}
    </FormDialog>
  );
}
