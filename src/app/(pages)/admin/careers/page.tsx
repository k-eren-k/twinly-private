import Link from "next/link";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Plus, Briefcase, MapPin, Pencil, Clock } from "lucide-react";
import { getCareers } from "@/app/actions/careers";

export default async function CareersAdminPage() {
    const { data: careers } = await getCareers();

    const stats = {
        total: careers?.length || 0,
        open: careers?.filter((c: any) => c.isOpen).length || 0,
        closed: careers?.filter((c: any) => !c.isOpen).length || 0
    };

    return (
        <div className="min-h-screen bg-black flex">
            <AdminSidebar />

            <main className="flex-1 min-h-screen">
                <header className="h-14 border-b border-zinc-800 flex items-center justify-between px-6">
                    <h1 className="text-sm font-medium text-white">Careers</h1>
                    <Link
                        href="/admin/careers/new"
                        className="h-8 px-3 bg-lime-400 text-[#0B0B0C] text-xs font-medium rounded-md flex items-center gap-1.5 hover:bg-lime-300"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        New Position
                    </Link>
                </header>

                <div className="p-6">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        {[
                            { label: "Total Positions", value: stats.total },
                            { label: "Open", value: stats.open },
                            { label: "Closed", value: stats.closed }
                        ].map(s => (
                            <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                                <p className="text-xs text-zinc-400 mb-1">{s.label}</p>
                                <p className="text-xl font-semibold text-white">{s.value}</p>
                            </div>
                        ))}
                    </div>

                    {/* Table */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        {careers?.length === 0 ? (
                            <div className="p-8 text-center text-zinc-500 text-sm">
                                No positions yet.{" "}
                                <Link href="/admin/careers/new" className="text-white hover:underline">Create one</Link>
                            </div>
                        ) : (
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-zinc-800">
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Position</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Department</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Location</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Type</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3">Status</th>
                                        <th className="text-left text-xs font-medium text-zinc-400 px-4 py-3 w-16"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {careers?.map((career: any) => (
                                        <tr key={career.id} className="hover:bg-zinc-800/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center">
                                                        <Briefcase className="w-4 h-4 text-zinc-400" />
                                                    </div>
                                                    <span className="text-sm text-white">{career.title}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-zinc-400">{career.department}</td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1.5 text-sm text-zinc-400">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    {career.location}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1.5 text-sm text-zinc-400">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {career.type}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1.5 text-xs ${career.isOpen ? "text-green-400" : "text-zinc-500"}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${career.isOpen ? "bg-green-400" : "bg-zinc-500"}`}></span>
                                                    {career.isOpen ? "Open" : "Closed"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Link href={`/admin/careers/${career.id}`} className="p-1.5 text-zinc-400 hover:text-white">
                                                    <Pencil className="w-4 h-4" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

