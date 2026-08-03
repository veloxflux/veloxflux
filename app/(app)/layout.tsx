import { Sidebar } from "@/components/ui/sidebar";
import { getLang } from "@/lib/lang";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang();
  return (
    <div className="flex min-h-screen bg-paper print:block">
      <div className="print:hidden">
        <Sidebar lang={lang} />
      </div>
      <main className="flex-1 px-10 py-8 max-w-6xl print:p-0 print:max-w-none">{children}</main>
    </div>
  );
}
