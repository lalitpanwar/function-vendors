// LeadStatus enum -> Title Case for display/StatusBadge
const LEAD_STATUS_LABEL = {
  CREATED: "Created",
  CONTACTED: "Contacted",
  CONVERTED: "Converted",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

// LeadSource enum -> Title Case
const LEAD_SOURCE_LABEL = {
  PROFILE: "Profile",
  SEARCH: "Search",
  FEATURED: "Featured",
  ADVERTISEMENT: "Advertisement",
  DIRECT: "Direct",
};

// LeadContactMethod enum -> Title Case
const LEAD_CONTACT_METHOD_LABEL = {
  CALL_NOW: "Call Now",
  CALLBACK: "Callback",
};

/** Flattens a Prisma Lead (with its `customer`/`professional`/`professionalService` relations) into a table-friendly row. */
export function formatLeadRow(lead) {
  return {
    id: lead.id,
    customerName: lead.customer?.name || "Unnamed",
    customerPhone: lead.customer?.phone,
    professionalId: lead.professional?.id,
    professionalName: lead.professional?.user?.name || "Unnamed",
    professionalCode: lead.professional?.professionalCode,
    profession: lead.professionalService?.service?.profession?.name || "-",
    service: lead.professionalService?.service?.name || "-",
    source: LEAD_SOURCE_LABEL[lead.source] ?? lead.source,
    contactMethod: LEAD_CONTACT_METHOD_LABEL[lead.contactMethod] ?? lead.contactMethod,
    status: LEAD_STATUS_LABEL[lead.status] ?? lead.status,
    statusCode: lead.status,
    createdAt: new Date(lead.createdAt).toLocaleDateString("en-IN", {
      year: "2-digit",
      month: "short",
      day: "numeric",
    }),
    createdAtRaw: lead.createdAt,
  };
}
