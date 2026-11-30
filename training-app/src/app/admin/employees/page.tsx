import { prisma } from "@/lib/prisma";
import { EmployeeForm } from "./EmployeeForm";
import { ResetPinForm } from "./ResetPinForm";

export default async function EmployeesPage() {
  const [restaurants, employees] = await Promise.all([
    prisma.restaurant.findMany({ orderBy: { name: "asc" } }),
    prisma.employee.findMany({
      include: { restaurant: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <EmployeeForm restaurants={restaurants} />

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">All employees</h2>
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Restaurant</th>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">PIN</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="border-t border-gray-100">
                  <td className="px-3 py-2">{e.name}</td>
                  <td className="px-3 py-2">{e.email}</td>
                  <td className="px-3 py-2">{e.restaurant.name}</td>
                  <td className="px-3 py-2">{e.role}</td>
                  <td className="px-3 py-2">
                    <ResetPinForm employeeId={e.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
