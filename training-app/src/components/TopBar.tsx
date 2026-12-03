import Image from "next/image";
import { logout } from "@/app/login/actions";
import { setLanguage } from "@/app/language/actions";

export function TopBar({
  title,
  language,
  name,
  backHref,
}: {
  title: string;
  language: "EN" | "ES";
  name: string;
  backHref?: string;
}) {
  const other = language === "EN" ? "ES" : "EN";
  const otherLabel = language === "EN" ? "Español" : "English";

  return (
    <header className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
      <div className="flex items-center gap-2">
        {backHref && (
          <a
            href={backHref}
            aria-label="Back"
            className="flex h-8 w-8 items-center justify-center rounded-full text-xl text-gray-500"
          >
            ←
          </a>
        )}
        <Image src="/rk-logo.png" alt="" width={32} height={32} className="h-8 w-8" />
        <div>
          <p className="text-base font-semibold">{title}</p>
          <p className="text-xs text-gray-500">{name}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <form action={setLanguage}>
          <input type="hidden" name="language" value={other} />
          <button
            type="submit"
            className="rounded-full border border-gray-300 px-3 py-1 text-xs font-medium"
          >
            {otherLabel}
          </button>
        </form>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
