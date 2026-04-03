import SettingsSidebar from "@/components/settings-sidebar";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex-1 items-stretch md:grid md:grid-cols-[250px_1fr]">
        <aside className="hidden h-full md:block">
          <SettingsSidebar />
        </aside>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
