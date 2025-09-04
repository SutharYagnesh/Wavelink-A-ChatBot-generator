export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-transparent">
      {children}
    </section>
  );
}
