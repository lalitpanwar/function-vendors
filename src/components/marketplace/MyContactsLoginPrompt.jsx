"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LazyCustomerAuthDialog as CustomerAuthDialog } from "@/components/marketplace/LazyCustomerAuthDialog";
import { brandButton } from "@/components/marketplace/brand-button";

export function MyContactsLoginPrompt() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card px-6 py-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-foreground">
          <UserRound className="size-6" />
        </span>
        <div className="space-y-1">
          <h1 className="font-display text-xl font-bold text-ink">Login to see your contacts</h1>
          <p className="text-sm text-muted-foreground">See every professional you&apos;ve contacted, all in one place.</p>
        </div>
        <Button className={brandButton({ size: "lg" })} onClick={() => setOpen(true)}>
          <LogIn />
          Login with OTP
        </Button>
      </div>
      <CustomerAuthDialog open={open} onOpenChange={setOpen} onVerified={() => router.refresh()} />
    </>
  );
}
