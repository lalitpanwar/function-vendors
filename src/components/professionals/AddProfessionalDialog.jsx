"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/shared/FormDialog";
import CreateProfessionalForm from "./CreateProfessionalForm";

export function AddProfessionalDialog() {
  return (
    <FormDialog
      trigger={
        <Button>
          <Plus className="h-4 w-4" />
          Add Professional
        </Button>
      }
      title="Add Professional"
      description="Create a new professional (karigar) profile."
    >
      {(close) => <CreateProfessionalForm onSuccess={close} onCancel={close} />}
    </FormDialog>
  );
}
