/**
 * Header sign-in wording: the user icon is for customers ("I need a service").
 * Professionals sign in or register from the footer.
 * Everything the visitor reads about it lives here, not in the components.
 */
export const LOGIN_OPTIONS = {
  customer: {
    title: "I need a service",
    description: "Sign in to see numbers and call",
  },
};

/** The footer's "For Professionals" column. */
export const PROFESSIONAL_FOOTER = {
  heading: "For Professionals",
  login: "Professional login",
  register: "Register as a professional",
  getListed: "Get listed (message us)",
};

/** Shown in the phone-verification popup: why we ask for a number (kept to 2 points; the full story will get its own page). */
export const AUTH_DIALOG = {
  reasonsHeading: "Why we ask you to verify",
  reasons: [
    "See the professional's number and call directly",
    "Keep your unlocked numbers in My Contacts",
  ],
  note: "Just your phone number and an OTP — no password. We never share it.",
};
