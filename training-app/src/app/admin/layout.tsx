import Image from "next/image";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/app/login/actions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="mx-auto min-h-dvh max-w-2xl">
      <header className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Image src="/rk-logo.png" alt="" width={32} height={32} className="h-8 w-8" />
          <div>
            <p className="text-base font-semibold">Head Office</p>
            <p className="text-xs text-gray-500">{admin.name}</p>
          </div>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600"
          >
            Sign out
          </button>
        </form>
      </header>

      <nav className="flex gap-4 border-b border-gray-200 px-4 py-2 text-sm font-medium">
        <a href="/admin/employees">Employees</a>
        <a href="/admin/modules">Training content</a>
        <a href="/admin/daily">Daily exercise</a>
        <a href="/admin/daily-question">Daily question</a>
        <a href="/admin/results">Results</a>
      </nav>

      <div className="p-4">{children}</div>
    </div>
  );
}
