# Gather & Grain — QR restaurant ordering

A React and Express restaurant app for QR table ordering. It includes live kitchen status, waiter requests, stock controls, customer bill splitting, UPI and optional Razorpay payment, reservations, coupons, loyalty points, WhatsApp receipt sharing, sales reports and staff roles.

## Run locally

1. Install Node.js 20+.
2. Copy `.env.example` to `.env`; configure MongoDB, UPI, restaurant/GST details, and separate manager, kitchen and billing PINs.
3. Run `npm install` and `npm run dev`.
4. Open `http://localhost:5173/?table=04`. In development, `2468` is the fallback staff PIN for each role until you configure the role PINs.

Without MongoDB, data is held in memory and resets when the server restarts. Set `MONGODB_URI` to persist orders, menu edits, reservations, inventory, members and settings.

## Service features

- **Inventory:** Manager sets a portions-on-hand count per dish in Menu editor. Orders decrement it; when it reaches zero, the menu marks the dish unavailable. Blank stock means unlimited portions.
- **Reservations:** Customers submit a request without an account. Billing or manager staff confirms or declines it from the dashboard.
- **Roles:** Manager can configure restaurant/menu/stock; Kitchen handles order status and waiter requests; Billing sees sales/reservations and marks bills paid.
- **Loyalty:** A guest can enter a phone number at checkout. Each paid ₹100 earns one point, which can be looked up with that phone number.
- **GST:** Manager can set restaurant name, GSTIN and tax rate; the server calculates tax and receipts show the saved rate/details.
- **Coupons:** Demo codes are `WELCOME10`, `GRAIN15`, and `SWEET100`; rules are in `server/index.js`.
- **Food customization:** Manager can add paid add-ons in the menu editor (for example `Extra cheese:50, Sauce:25`). Guests can choose add-ons, spice level, and special requests; the server validates prices and sends the choices to the kitchen.
- **Table floor:** Manager and billing can see 20 table tiles with active order status and amount due. Resetting a table opens a fresh session while preserving old bills.
- **Order cancellation/refund:** Billing or manager enters a reason; cancellation restores tracked portions. Successful Razorpay payments can be refunded through Razorpay; manual payments remain pending until staff records the refund.
- **Shift closing:** Manager or billing can open/close a shift and save a summary of cash, UPI, online, unpaid and cancelled amounts.
- **UPI reconciliation:** Billing selects the payment method; recording a UPI payment requires saving its UTR/reference number.

## Payment and WhatsApp setup

The UPI QR works with `UPI_ID`. To enable Razorpay, set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` on the server, then configure `RAZORPAY_WEBHOOK_SECRET` and the webhook URL `/api/payments/webhook` in the Razorpay dashboard. Keep the secret server-side; first use Razorpay Test Mode, then configure live keys after validating checkout and webhook behavior. The app verifies the checkout signature on the server, following [Razorpay's Standard Checkout guidance](https://razorpay.com/docs/payments/payment-gateway/ios-integration/standard/integration-steps/).

The WhatsApp receipt button opens WhatsApp with a pre-filled receipt for the customer to send. Sending messages automatically through WhatsApp Business Cloud API requires Meta credentials and an approved template.

Ready notifications appear while the customer's page is open and browser permission is granted. Kitchen sound must be enabled from the staff dashboard after signing in.

## Deploy to Render

1. Push this folder to a GitHub repository and create a Render Blueprint from `render.yaml`.
2. Set MongoDB, UPI, restaurant/GST settings, three separate staff PINs, and optional Razorpay credentials in Render's environment settings.
3. Deploy. The Express server serves the React bundle and API from the same HTTPS domain, so table QR codes work on phones.

`npm run build` creates the production client bundle; `npm start` runs the server.
