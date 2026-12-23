import { ActiveAuditWorkflow } from "@/components/workforce/audit/ActiveAuditWorkflow";

export const instant = false;

export default async function WorkforceAuditDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ActiveAuditWorkflow jobId={id} />;
}