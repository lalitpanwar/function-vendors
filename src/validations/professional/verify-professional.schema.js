import { z } from "zod";

export const verifyProfessionalSchema = z
  .object({
    decision: z.enum(["ACTIVE", "REJECTED"], { message: "Invalid decision." }),
    callType: z.enum(["VIDEO", "AUDIO"], { message: "Select whether this was a video or audio call." }),
    documentType: z.enum(["AADHAAR", "VOTER_ID", "DRIVING_LICENSE"]).nullish(),
    nameAddressConfirmed: z.boolean(),
    remarks: z.string().trim().min(1, { message: "A remark is required when verifying a professional." }),
  })
  .refine(
    (data) => {
      if (data.decision !== "ACTIVE") return true;
      if (data.callType === "VIDEO") return !!data.documentType;
      if (data.callType === "AUDIO") return data.nameAddressConfirmed === true;
      return false;
    },
    {
      message: "Confirm the verification details for this call type before approving.",
      path: ["documentType"],
    }
  );
