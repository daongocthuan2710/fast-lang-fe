export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-6 py-10 sm:justify-center">
      <p className="text-lg font-semibold text-primary">Fast Lang</p>
      {children}
    </main>
  );
}
