import { AdminZoneDispatchEditor } from "@/components/admin/AdminZoneDispatchEditor";
import { AdminZonesView } from "@/components/admin/AdminZonesView";

export default function Page() {
  return (
    <div className="space-y-10">
      <AdminZoneDispatchEditor />
      <AdminZonesView />
    </div>
  );
}