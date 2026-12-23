import { AdminFinancialControl } from "@/components/admin/AdminFinancialControl";

export const instant = false;
import { AdminFinancialAnalyticsDashboard } from "@/components/admin/analytics/AdminFinancialAnalyticsDashboard";

export default function Page() {
  return (
    <div className="space-y-10">
      <AdminFinancialAnalyticsDashboard />
      <AdminFinancialControl />
    </div>
  );
}