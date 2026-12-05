"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PhoneCall, Star, TriangleAlertIcon } from "lucide-react";
import { toast } from "sonner";

import { submitReviewAction } from "@/actions/marketplace/submit-review.action";
import { LazyCustomerAuthDialog as CustomerAuthDialog } from "@/components/marketplace/LazyCustomerAuthDialog";
import { brandButton } from "@/components/marketplace/brand-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const LABELS = { 1: "Poor", 2: "Below average", 3: "Okay", 4: "Good", 5: "Excellent" };

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="space-y-2 text-center">
      <div className="inline-flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            onMouseEnter={() => setHover(star)}
            onClick={() => onChange(star)}
            className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-foreground/20 focus-visible:outline-none"
          >
            <Star
              className={cn("size-9", star <= shown ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")}
            />
          </button>
        ))}
      </div>
      <p className="h-5 text-sm font-medium text-muted-foreground">{shown ? LABELS[shown] : "Tap a star to rate"}</p>
    </div>
  );
}

/**
 * ReviewButton
 *
 * "Rate this professional" — handles every state in one dialog:
 * not signed in → OTP first (CustomerAuthDialog), signed in but never
 * contacted them → explain why, eligible → star picker + optional text
 * (pre-filled when editing their earlier review). `eligibility` comes from
 * the server and refreshes after sign-in via router.refresh().
 */
export function ReviewButton({ professionalId, professionalName, isCustomerLoggedIn, eligibility, autoOpen = false }) {
  const router = useRouter();
  const existing = eligibility?.existing ?? null;
  const [open, setOpen] = useState(autoOpen && isCustomerLoggedIn);
  const [authOpen, setAuthOpen] = useState(false);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [review, setReview] = useState(existing?.review ?? "");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!isCustomerLoggedIn) {
      setAuthOpen(true);
      return;
    }
    setOpen(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!rating) {
      setError("Please choose a rating.");
      return;
    }
    setError("");
    startTransition(async () => {
      const result = await submitReviewAction(professionalId, { rating, review });
      if (result.needsVerification) {
        setOpen(false);
        setAuthOpen(true);
        return;
      }
      if (!result.success) {
        setError(Object.values(result.errors ?? {})[0] || result.message);
        return;
      }
      toast.success(result.message);
      setOpen(false);
      router.refresh();
    });
  }

  const name = professionalName || "this professional";

  return (
    <>
      <Button onClick={handleClick} className={brandButton({ variant: "outline" })}>
        <Star className="size-4" />
        {existing ? "Edit your review" : "Rate this professional"}
      </Button>

      <CustomerAuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        onVerified={() => {
          router.refresh();
          setOpen(true);
        }}
        title="Verify your number to leave a review"
        description="Only customers who contacted a professional through Hathodi can rate them."
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-ink">
              {existing ? "Edit your review" : `Rate ${name}`}
            </DialogTitle>
            <DialogDescription>Your honest rating helps other customers choose with confidence.</DialogDescription>
          </DialogHeader>

          {!isCustomerLoggedIn ? (
            // Just verified — waiting for the refreshed eligibility to arrive.
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Checking…
            </div>
          ) : !eligibility?.canReview ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
                <PhoneCall className="size-5" />
              </span>
              <p className="text-sm text-muted-foreground">
                You can rate {name} after contacting them through Hathodi. Tap <strong>Call Now</strong> or{" "}
                <strong>WhatsApp</strong> on this page first.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <StarPicker value={rating} onChange={setRating} />

              <div className="space-y-1.5">
                <Label htmlFor="review-text">Your review (optional)</Label>
                <Textarea
                  id="review-text"
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="How was the work? Was the price fair? Did they arrive on time?"
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <TriangleAlertIcon />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" disabled={isPending} className={brandButton({ size: "lg", className: "w-full" })}>
                {isPending ? <Loader2 className="animate-spin" /> : <Star />}
                {existing ? "Update review" : "Submit review"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
