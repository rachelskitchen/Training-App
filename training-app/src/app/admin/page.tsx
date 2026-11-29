import Link from "next/link";

export default function AdminHome() {
  const links = [
    { href: "/admin/employees", label: "Add or view employees" },
    { href: "/admin/modules", label: "Add a training module" },
    { href: "/admin/results", label: "See who's completed what" },
  ];

  return (
    <ul className="flex flex-col gap-3">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="block rounded-xl border border-gray-200 px-4 py-4 text-base font-medium"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
