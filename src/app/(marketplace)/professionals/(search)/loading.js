import { ListingPageSkeleton } from "@/components/marketplace/skeletons";

export default function Loading() {
  return <ListingPageSkeleton withSearch cards={6} />;
}
