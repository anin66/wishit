import { AppShell } from "@/components/AppShell";
import { WishItProvider } from "@/lib/store";

export default function HomePage() {
  return (
    <WishItProvider>
      <AppShell />
    </WishItProvider>
  );
}
