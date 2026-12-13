import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, PageHero, Section } from "@/components/site/Bits";
import { Button } from "@/components/ui/button";
import { formatSlot } from "@/lib/booking";
import { cancelBooking, getBooking } from "@/lib/forms.functions";

export const Route = createFileRoute("/booking/$token")({
  loader: async ({ params }) => {
    if (!/^[0-9a-f-]{36}$/i.test(params.token)) throw notFound();
    const booking = await getBooking({ data: { token: params.token } });
    if (!booking) throw notFound();
    return booking;
  },
  head: () => ({
    meta: [{ title: "Your call booking | Finzen" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  notFoundComponent: () => (
    <Section title="Booking not found">
      <p className="text-muted-foreground">This link is not valid. Please book again or contact us.</p>
      <Link to="/contact" className="mt-4 inline-block underline">
        Go to Contact
      </Link>
    </Section>
  ),
  errorComponent: () => (
    <Section title="Something went wrong">
      <Link to="/contact" className="underline">
        Go to Contact
      </Link>
    </Section>
  ),
  component: ManageBooking,
});

function ManageBooking() {
  const booking = Route.useLoaderData();
  const { token } = Route.useParams();
  const router = useRouter();
  const cancel = useServerFn(cancelBooking);
  const mutation = useMutation({
    mutationFn: () => cancel({ data: { token } }),
    onSuccess: async (res) => {
      if (res.ok) {
        toast.success("Your booking has been cancelled.");
        await router.invalidate();
      } else toast.error(res.error);
    },
    onError: () => toast.error("We could not cancel the booking. Please try again."),
  });
  const cancelled = booking.status === "Cancelled";
  return (
    <>
      <PageHero eyebrow="Your booking" title="Manage your call with Finzen" />
      <Section>
        <Card className="max-w-xl space-y-2">
          <p className="text-lg font-semibold">
            {booking.slot_date} at {formatSlot(booking.slot_time)} IST
          </p>
          <p className="text-muted-foreground">
            {booking.mode} · {booking.name}
          </p>
          <p>
            Status: <b>{booking.status}</b>
          </p>
          {cancelled ? (
            <Button asChild className="mt-3 rounded-full">
              <Link to="/contact">Book a new slot</Link>
            </Button>
          ) : (
            <div className="mt-3 flex flex-wrap gap-3">
              <Button
                variant="outline"
                className="rounded-full"
                disabled={mutation.isPending}
                onClick={() => {
                  if (window.confirm("Cancel this call?")) mutation.mutate();
                }}
              >
                Cancel this call
              </Button>
              <p className="basis-full text-sm text-muted-foreground">
                To move the call to another time, cancel it here and book a new slot on the Contact
                page.
              </p>
            </div>
          )}
        </Card>
      </Section>
    </>
  );
}
