"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { CheckCircle2, CircleCheck, CircleX, CreditCard, Phone, Video, XCircle } from "lucide-react";

import { verifyProfessionalAction } from "@/actions/professional/verify-professional.action";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { VERIFICATION_DOCUMENT_TYPE_LABEL as DOCUMENT_TYPE_LABEL } from "@/lib/verification-document-type";
import { PublicProfilePreview } from "./PublicProfilePreview";

const CALL_TYPES = [
  { value: "VIDEO", label: "Video call", icon: Video },
  { value: "AUDIO", label: "Audio call", icon: Phone },
];

const DOCUMENT_TYPES = Object.entries(DOCUMENT_TYPE_LABEL).map(([value, label]) => ({ value, label }));

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
}

export function VerificationPanel({ professional }) {
  const [callType, setCallType] = useState(null);
  const [documentType, setDocumentType] = useState(null);
  const [nameAddressConfirmed, setNameAddressConfirmed] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [isPending, startTransition] = useTransition();

  const isPendingReview = professional.status === "PENDING";
  const isVerified = professional.status === "ACTIVE";

  const callConfirmed = callType === "VIDEO" ? !!documentType : callType === "AUDIO" ? nameAddressConfirmed : false;
  const canApprove = !!callType && callConfirmed && !!remarks.trim();
  const canReject = !!callType && !!remarks.trim();

  function handleDecision(decision) {
    startTransition(async () => {
      const result = await verifyProfessionalAction(professional.id, decision, {
        callType,
        documentType: callType === "VIDEO" ? documentType : null,
        nameAddressConfirmed: callType === "AUDIO" ? nameAddressConfirmed : false,
        remarks,
      });
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        {isVerified ? (
          <CircleCheck className="size-6 text-emerald-500" />
        ) : (
          <CircleX className="size-6 text-destructive" />
        )}
        <span className={cn("text-sm font-medium", isVerified ? "text-emerald-600 dark:text-emerald-400" : "text-destructive")}>
          {isVerified ? "Verified" : "Not Verified"}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {!isPendingReview ? (
            <div className="space-y-2 text-sm">
              {professional.verifiedBy && (
                <p className="text-muted-foreground">
                  Verified by {professional.verifiedBy.user?.name} on {formatDate(professional.verifiedAt)}
                </p>
              )}
              {professional.verificationCallType && (
                <p className="text-muted-foreground">
                  Call type: {professional.verificationCallType === "VIDEO" ? "Video call" : "Audio call"}
                </p>
              )}
              {professional.verificationCallType === "VIDEO" && professional.verificationDocumentType && (
                <p className="text-muted-foreground">
                  Address verified via: {DOCUMENT_TYPE_LABEL[professional.verificationDocumentType]}
                </p>
              )}
              {professional.verificationCallType === "AUDIO" && (
                <p className="text-muted-foreground">
                  Name &amp; address confirmed verbally: {professional.nameAddressConfirmed ? "Yes" : "No"}
                </p>
              )}
              {professional.verificationRemarks && (
                <p className="rounded-md bg-muted p-3 text-foreground">{professional.verificationRemarks}</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Call the professional to verify their details, then record it here before approving or rejecting.
              </p>

              <div className="space-y-1.5">
                <Label>How did you verify them?</Label>
                <div className="grid grid-cols-2 gap-2">
                  {CALL_TYPES.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setCallType(value)}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-lg border p-2.5 text-sm font-medium transition-colors",
                        callType === value
                          ? "border-primary bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted"
                      )}
                    >
                      <Icon className="size-4" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {callType === "VIDEO" && (
                <div className="space-y-1.5">
                  <Label>Which document did you verify their address with?</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {DOCUMENT_TYPES.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setDocumentType(value)}
                        className={cn(
                          "flex flex-col items-center justify-center gap-1.5 rounded-lg border p-2.5 text-xs font-medium transition-colors",
                          documentType === value
                            ? "border-primary bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted"
                        )}
                      >
                        <CreditCard className="size-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {callType === "AUDIO" && (
                <div className="space-y-1.5">
                  <Label>What did you confirm on the call?</Label>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox checked={nameAddressConfirmed} onCheckedChange={(v) => setNameAddressConfirmed(!!v)} />
                    Professional correctly stated their name and address.
                  </label>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="verification-remarks">Remark</Label>
                <Textarea
                  id="verification-remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Video call — name, face and address matched the ID shown on camera."
                />
                <p className="text-xs text-muted-foreground">
                  Never write an Aadhaar or other ID number here, and don&apos;t take screenshots of the ID — we only
                  record that it was checked on the call.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending || !canReject}
                  onClick={() => handleDecision("REJECTED")}
                  className="w-full sm:w-auto"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
                <Button
                  type="button"
                  disabled={isPending || !canApprove}
                  onClick={() => handleDecision("ACTIVE")}
                  className="w-full sm:w-auto"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark Verified & Approve
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <PublicProfilePreview professional={professional} />
        </div>
      </div>
    </div>
  );
}
