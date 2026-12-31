// Admin audit log: who did what, when (latest 200 entries).
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/adminGuard";
import { connectDb } from "@/lib/db";
import { AuditLog, type AuditLogDoc } from "@/models/AuditLog";
import { formatDhaka } from "@/lib/dates";

export const metadata: Metadata = { title: "Audit Log — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  await requireAdminPage();
  await connectDb();
  const logs = await AuditLog.find()
    .sort({ createdAt: -1 })
    .limit(200)
    .lean<(AuditLogDoc & { createdAt: Date })[]>();

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl">Audit Log</h1>
      <p className="mt-1 font-bangla text-xs text-mist">
        গুরুত্বপূর্ণ সব পরিবর্তনের রেকর্ড (সর্বশেষ ২০০টি)। এটা মুছে ফেলা যায় না।
      </p>

      {logs.length === 0 ? (
        <div className="mt-6 rounded-xs border border-line bg-coal p-10 text-center">
          <p className="font-bangla text-mist">এখনও কোনো রেকর্ড নেই।</p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-xs border border-line">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-line bg-coal font-bangla text-xs text-mist">
              <tr>
                <th className="px-3 py-2.5">সময়</th>
                <th className="px-3 py-2.5">কে</th>
                <th className="px-3 py-2.5">কাজ</th>
                <th className="px-3 py-2.5">টার্গেট</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {logs.map((log, i) => (
                <tr key={i} className="hover:bg-raised/50">
                  <td className="px-3 py-2.5 font-bangla text-xs text-mist">{formatDhaka(log.createdAt)}</td>
                  <td className="px-3 py-2.5 text-xs">{log.actorName}</td>
                  <td className="px-3 py-2.5 text-xs text-gold">{log.action}</td>
                  <td className="px-3 py-2.5 text-xs text-mist">{log.targetType}: {log.targetId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
