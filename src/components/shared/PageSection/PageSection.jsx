import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

/**
 * PageSection
 *
 * Standard page layout: PageHeader (title left, action right) on top,
 * arbitrary content wrapped in a Card below.
 *
 * @param {string} title
 * @param {string} [description]
 * @param {React.ReactNode} [action] - Typically a <Button>, rendered top-right.
 * @param {React.ReactNode} children - Rendered inside the Card.
 */
export function PageSection({ title, description, action, children }) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} action={action} />

      <Card>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  );
}
