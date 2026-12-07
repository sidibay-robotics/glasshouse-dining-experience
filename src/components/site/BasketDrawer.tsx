import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useBasket } from "@/lib/basket";
import { BasketLines, ModeToggle, TotalsTable } from "./BasketSummary";

export function BasketDrawer() {
  const { open, setOpen, lines } = useBasket();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b p-6 text-left">
          <SheetTitle className="font-display text-3xl font-normal">Your basket</SheetTitle>
          <SheetDescription>Review your dishes, then continue to your details.</SheetDescription>
        </SheetHeader>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="font-display text-2xl">Nothing here yet</p>
            <p className="text-sm text-muted-foreground">Pick a dish from the 3D table or the menu.</p>
            <Button variant="outline" className="rounded-full" asChild onClick={() => setOpen(false)}>
              <Link to="/" hash="menu">
                Browse the menu
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <BasketLines />
            </div>
            <div className="space-y-4 border-t p-6">
              <ModeToggle />
              <TotalsTable />
              <Button size="lg" className="w-full rounded-full" asChild onClick={() => setOpen(false)}>
                <Link to="/checkout">Continue to checkout</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
