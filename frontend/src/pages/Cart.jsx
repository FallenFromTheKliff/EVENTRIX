import { useState } from "react";
import { Link } from "react-router";
import { useShallow } from "zustand/react/shallow";

import { pick } from "../store/pick";
import { useCart } from "../store/useCart";

import { toSlug } from "../utils/events";
import { toBooking } from "../utils/tickets";
import { bookingButton } from "../utils/styles";
import { cartTable } from "../utils/tables";

import useMessage from "../hooks/useMessage";

import BookingTable from "../components/transactions/BookingTable";
import ConfirmModal from "../components/ui/ConfirmModal";
import Popups from "../components/ui/Popups";

const { removeFromCart } = useCart.getState();

export default function Cart() {
  const { cartItems, cartLoading, cartError } = useCart(useShallow(pick("cart", "cartItems")));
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
      <BookingTable
        title="My Cart"
        name="cart items"
        placeholder="Search cart..."
        empty="Your cart is empty."
        columns={cartTable}
        bookings={cartItems.map(toBooking)}
        loading={cartLoading}
        error={cartError}
      >
        {({ cartItemId, eventId, eventTitle }) => (
          <>
            <Link
              to={`/events/${toSlug(eventTitle)}`}
              state={{ payment: true, cartItemIds: [cartItemId], from: "/cart", eventId }}
              className={`${bookingButton} bg-green-500 text-white hover:brightness-50`}
            >
              PROCEED TO PAYMENT
            </Link>
            <button
              type="button"
              onClick={() => handleRemove(cartItemId)}
              disabled={removingItemId === cartItemId}
              className={`${bookingButton} bg-red-500 text-white`}
            >
              {removingItemId === cartItemId ? "REMOVING..." : "REMOVE FROM CART"}
            </button>
          </>
        )}
      </BookingTable>
      <Popups>
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </div>
  );
}