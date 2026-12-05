import { cva } from "class-variance-authority";

/**
 * brandButton
 *
 * The one button style for the marketplace — softly squared corners (rounded-md, like a classic CTA button), soft shadow,
 * small lift on hover, visible focus ring. Pass it as `className` to the
 * shared shadcn <Button> (tailwind-merge lets these win over its defaults):
 *
 *   <Button asChild className={brandButton({ variant: "outline", size: "lg" })}>
 *
 * One brand colour (near-black, see --brand in globals.css), a green `call` for the Call action, and neutral dark. `light` is for
 * use on a brand/dark surface; `whatsapp` keeps WhatsApp's own green
 * because that's what people recognise.
 */
export const brandButton = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-all duration-200 outline-none hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-60 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Key action inside dialogs (Send OTP, Verify): the brand purple, same as the logo.
        action: "bg-logo text-white shadow-sm hover:bg-logo-deep hover:shadow-md",
        primary: "bg-brand text-white shadow-sm hover:bg-brand-deep hover:shadow-md",
        dark: "bg-ink text-white shadow-md shadow-ink/20 hover:bg-ink/90 hover:shadow-lg",
        light: "bg-white text-ink shadow-md hover:bg-white hover:shadow-lg",
        // Secondary action on a dark band (the main one there is `light`).
        onDark: "border border-white/30 bg-transparent text-white shadow-none hover:bg-white/10",
        outline:
          "border border-border bg-card text-brown shadow-xs hover:border-brand hover:bg-card hover:text-brand-deep hover:shadow-sm",
        // Call-to-action green: the one colour on the page, so the main action stands out.
        call: "bg-emerald-700 text-white shadow-md shadow-emerald-700/30 hover:bg-emerald-800 hover:shadow-lg focus-visible:ring-emerald-700/25",
        ghost: "bg-transparent text-brown shadow-none hover:translate-y-0 hover:bg-secondary hover:text-brand-deep",
        whatsapp: "bg-[#25D366] text-white shadow-md shadow-[#25D366]/25 hover:bg-[#1fbd5a] hover:shadow-lg",
      },
      size: {
        sm: "h-9 px-4 text-sm [&_svg:not([class*='size-'])]:size-4",
        md: "h-11 px-5 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 px-7 text-base [&_svg:not([class*='size-'])]:size-5",
        icon: "size-10 p-0 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);
