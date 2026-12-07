import { VENUE_KINDS } from "@/lib/hall-info";

/** Says what each venue word means. `only`: the types of one hall (else all of them). */
export function VenueKinds({ only }: { only?: string[] }) {
  const kinds = only ? VENUE_KINDS.filter((kind) => only.includes(kind.value)) : VENUE_KINDS;
  return (
    <dl className="divide-y">
      {kinds.map((kind) => (
        <div key={kind.value} className="grid gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-6">
          <dt className="font-semibold text-ink">{kind.name}</dt>
          <dd className="text-[#374151]">{kind.text}</dd>
        </div>
      ))}
    </dl>
  );
}
