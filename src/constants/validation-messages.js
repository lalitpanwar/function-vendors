//Purpose: ek jagah likhoge to asani se message change kar loge 25 jagah alag alag change nhi krna padega
export const VALIDATION_MESSAGES = {
  NAME: {
    REQUIRED: "Name is required.",
    MAX: "Name is too long.",
    INVALID: "Name must contain only characters.",
  },

  //Email
  EMAIL: {
    REQUIRED: "Email is required.",
    INVALID: "Please enter a valid email address",
  },
  //Password
  PASSWORD: {
    REQUIRED: "Password is required.",
    MIN: "Password must be at least 6 characters.",
    MAX: "Password is too long.",
  },
  //Phone
  PHONE: {
    REQUIRED: "Phone no. is required.",
    INVALID: "Please enter a valid 10-digit mobile number.",
  },
  //OTP
  OTP: {
    REQUIRED: "OTP is required.",
    LENGTH: "OTP must be 6 digits.",
  },

  //Joining Date
  JOINING_DATE: {
    REQUIRED: "Joining date is required.",
    INVALID: "Please enter a valid date.",
  },

  //Experience (years)
  EXPERIENCE: {
    INVALID: "Enter a whole number of years.",
    RANGE: "Experience must be between 0 and 75 years.",
  },
};
