import { AppShell } from "@/components/layout/AppShell";
import { ShoppingBag } from "lucide-react";

export default function ShopPage() {
  return (
    <AppShell>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <ShoppingBag size={32} className="text-[#CE82FF]" />
          <h1 className="text-2xl font-black text-[#3C3C3C]">Shop</h1>
        </div>
        <div className="border-2 border-[#E5E5E5] rounded-2xl p-8 text-center">
          <p className="text-[#AFAFAF] font-bold">Shop coming soon!</p>
        </div>
      </div>
    </AppShell>
  );
}
