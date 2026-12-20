import { AppHeader } from "@/features/auth/app-header";
import { RequireUser } from "@/features/auth/guards";

/** Every page in this group needs a signed-in user. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <RequireUser>
      <AppHeader />
      {children}
    </RequireUser>
  );
}
