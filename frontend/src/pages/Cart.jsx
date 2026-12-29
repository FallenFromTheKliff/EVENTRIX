import { useState } from "react";
import { Link } from "react-router";

import { useCart } from "../store/useCart";

import { toSlug } from "../utils/events";
import { toBooking } from "../utils/tickets";
import { bookingButton, emptyStyle, messageStyle, titleStyle } from "../utils/styles";
import { bookingOptions, cartFilters } from "../utils/filters";

import useFilters from "../hooks/useFilters";
import useMessage from "../hooks/useMessage";

import BookingCard from "../components/transactions/BookingCard";
import BookingHeader from "../components/transactions/BookingHeader";
import FilterRow from "../components/ui/FilterRow";
import Loading from "../components/ui/Loading";
import Reveal from "../components/ui/Reveal";
import ConfirmModal from "../components/ui/ConfirmModal";
import Popups from "../components/ui/Popups";
import Pagination from "../components/ui/Pagination";

export default function Cart() {
  const { cartItems, cartLoading, cartError, removeFromCart } = useCart();
  const { filters, handleFilter, page, shown, pages, setPage, items } = useFilters(cartItems.map(toBooking));
  const { message, fail, closeMessage } = useMessage();
  const [removingItemId, setRemovingItemId] = useState(null);

  const handleRemove = async (itemId) => {
    setRemovingItemId(itemId);

    try {
      await removeFromCart(itemId);
    } catch (error) {
      fail("Failed to remove from cart!", error);
    } finally {
      setRemovingItemId(null);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <title>Cart | EVENTRIX</title>
      <section className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-end gap-x-4">
          <h2 className={`relative ${titleStyle}`}>
            <Reveal variant="type">My Cart</Reveal>
          </h2>
          <Reveal variant="slide" className="ml-auto max-sm:order-2 max-sm:mt-3 max-sm:w-full">
            <FilterRow fields={cartFilters.filter(({ type }) => type === "search")} filters={filters} options={bookingOptions} onChange={handleFilter} />
          </Reveal>
          <div className="order-1 h-1 w-full bg-zinc-900 light:bg-zinc-600 2xl:order-2" />
          <Reveal variant="slide" className="order-2 w-full sm:mt-3 2xl:order-1 2xl:mt-0 2xl:w-auto">
            <FilterRow fields={cartFilters.filter(({ type }) => type !== "search")} filters={filters} options={bookingOptions} onChange={handleFilter} />
          </Reveal>
        </div>
        <div className="mt-4 flex flex-1 flex-col space-y-4">
          <Reveal variant="reappear" className="w-full">
            <BookingHeader />
          </Reveal>
          {cartLoading ? (
            <Loading>cart</Loading>
          ) : cartError ? (
            <p className={messageStyle}>{cartError}</p>
          ) : items.length ? (
            <Popups key={shown} mode="popLayout">
              {items.map((booking, i) => (
                <Reveal key={booking.cartItemId} order={i} among={items.length} className="w-full">
                  <BookingCard booking={booking}>
                    <Link
                      to={`/events/${toSlug(booking.eventTitle)}`}
                      state={{ payment: true, cartItemIds: [booking.cartItemId], from: "/cart", eventId: booking.eventId }}
                      className={`${bookingButton} bg-green-500 text-white hover:brightness-50`}
                    >
                      PROCEED TO PAYMENT
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleRemove(booking.cartItemId)}
                      disabled={removingItemId === booking.cartItemId}
                      className={`${bookingButton} bg-red-500 text-white`}
                    >
                      {removingItemId === booking.cartItemId ? "REMOVING..." : "REMOVE FROM CART"}
                    </button>
                  </BookingCard>
                </Reveal>
              ))}
            </Popups>
          ) : (
            <p className={emptyStyle}>
              {cartItems.length ? "No cart items match these filters." : "Your cart is empty."}
            </p>
          )}
          <Pagination page={page} pages={pages} among={items.length} onChange={setPage} className="pt-8" />
        </div>
      </section>
      <Popups>
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </div>
  );
}