// Labels + icons for ProfessionalActivity.action codes — shared by the
// profile timeline and the Activity Log page. Client-safe.
import {
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  Camera,
  FileCheck2,
  FileUp,
  IdCard,
  Images,
  IndianRupee,
  MapPin,
  MapPinned,
  ShieldAlert,
  Smartphone,
  UserCheck,
  UserPen,
  UserPlus,
} from "lucide-react";

export const ACTIVITY_ACTIONS = {
  CREATED: { label: "Profile created", icon: UserPlus },
  SIGNED_UP: { label: "Self sign-up", icon: Smartphone },
  PROFILE_UPDATED: { label: "Basic info", icon: UserPen },
  PHOTO_UPDATED: { label: "Photo", icon: Camera },
  ADDRESS_UPDATED: { label: "Address", icon: MapPin },
  PROFESSIONS_UPDATED: { label: "Professions", icon: BriefcaseBusiness },
  SERVICES_UPDATED: { label: "Work & prices", icon: IndianRupee },
  AREAS_UPDATED: { label: "Service areas", icon: MapPinned },
  DOCUMENT_UPLOADED: { label: "Document uploaded", icon: FileUp },
  AADHAAR_UPDATED: { label: "Aadhaar", icon: IdCard },
  DOCUMENT_REVIEWED: { label: "Document review", icon: FileCheck2 },
  VERIFIED: { label: "Verification", icon: BadgeCheck },
  STATUS_CHANGED: { label: "Status change", icon: ShieldAlert },
  NOTIFICATION_SENT: { label: "Notification", icon: Bell },
  ASSIGNED: { label: "Assignment", icon: UserCheck },
  GALLERY_UPDATED: { label: "Gallery", icon: Images },
};

export const ACTIVITY_ACTOR_LABEL = {
  STAFF: "Staff",
  PROFESSIONAL: "Professional",
  SYSTEM: "System",
};

export function getActivityAction(code) {
  return ACTIVITY_ACTIONS[code] ?? { label: code, icon: UserPen };
}
