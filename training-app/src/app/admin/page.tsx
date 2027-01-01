export default function AdminHome() {
  const links = [
    { href: "/admin/employees", label: "Add or view employees" },
    { href: "/admin/modules", label: "Add a training module" },
    { href: "/admin/daily-question", label: "Schedule the question of the day" },
    { href: "/admin/results", label: "See who's completed what" },
  ];

  return (
    <ul className="flex flex-col gap-3">
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            className="block rounded-xl border border-gray-200 px-4 py-4 text-base font-medium"
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
