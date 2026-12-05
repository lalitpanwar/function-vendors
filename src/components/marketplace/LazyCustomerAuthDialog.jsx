"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

// The OTP login dialog (form, OTP input, validation) is only needed once
// someone taps Login / Call / Rate — so its code is downloaded then, not on
// every marketplace page load.
const CustomerAuthDialog = dynamic(
  () => import("./CustomerAuthDialog").then((mod) => mod.CustomerAuthDialog),
  { ssr: false }
);

/** Same props as CustomerAuthDialog; mounts (and loads) it on first open. */
export function LazyCustomerAuthDialog(props) {
  const [opened, setOpened] = useState(props.open);
  if (props.open && !opened) setOpened(true);
  return opened ? <CustomerAuthDialog {...props} /> : null;
}
