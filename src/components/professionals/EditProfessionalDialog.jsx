"use client";

import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/shared/FormDialog";
import { EditProfessionalForm } from "./EditProfessionalForm";

export function EditProfessionalDialog({ professional }) {
  return (
    <FormDialog
      trigger={
        <Button variant="outline" size="sm">
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
      }
      title="Edit Professional"
      description="Update basic profile information."
    >
      {(close) => <EditProfessionalForm professional={professional} onSuccess={close} onCancel={close} />}
    </FormDialog>
  );
}
