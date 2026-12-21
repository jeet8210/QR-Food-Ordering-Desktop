import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Check,
  ChefHat,
  Clock3,
  Download,
  Flame,
  Leaf,
  LockKeyhole,
  Minus,
  Plus,
  Printer,
  QrCode,
  ReceiptText,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from "lucide-react";
import "react";
import "./styles.css";

const api = async (path, options = {}) => {
  const token = sessionStorage.getItem("staffToken");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const r = await fetch("/api" + path, { ...options, headers });
  if (!r.ok) {
    let message = "Could not connect to the restaurant system";
    try {
      message = (await r.json()).error || message;
    } catch {}
    throw new Error(message);
  }
  return r.headers.get("content-type")?.includes("image")
    ? URL.createObjectURL(await r.blob())
    : r.json();
};
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const fallback = [
  {
    id: "burrata",
    name: "Burrata & Heirloom Tomato",
    category: "Starters",
    price: 345,
    veg: true,
    description: "Creamy burrata, ripe tomatoes, basil oil, sourdough.",
    image:
      "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=750&q=82",
    popular: true,
  },
  {
    id: "tikka",
    name: "Smoky Paneer Tikka",
    category: "Starters",
    price: 320,
    veg: true,
    description: "Tandoor-kissed paneer, mint chutney, pickled onion.",
    image:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=750&q=82",
  },
  {
    id: "salad",
    name: "Pear & Walnut Salad",
    category: "Starters",
    price: 295,
    veg: true,
    description: "Peppery greens, poached pear, walnuts, honey mustard.",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=750&q=82",
  },
  {
    id: "risotto",
    name: "Lemon Parmesan Risotto",
    category: "Mains",
    price: 485,
    veg: true,
    description: "Slow-stirred arborio rice, parmesan, fresh lemon.",
    image:
      "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=750&q=82",
    popular: true,
  },
  {
    id: "pasta",
    name: "Roasted Tomato Pasta",
    category: "Mains",
    price: 425,
    veg: true,
    description: "House-made pasta, slow-roasted tomato, basil.",
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=750&q=82",
  },
  {
    id: "chicken",
    name: "Herb Roast Chicken",
    category: "Mains",
    price: 545,
    veg: false,
    description: "Free-range chicken, rosemary jus, garlic potatoes.",
    image:
      "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=750&q=82",
  },
  {
    id: "cake",
    name: "Dark Chocolate Torte",
    category: "Desserts",
    price: 265,
    veg: true,
    description: "Flourless chocolate cake, vanilla bean cream.",
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=750&q=82",
  },
  {
    id: "lemonade",
    name: "Garden Mint Lemonade",
    category: "Drinks",
    price: 145,
    veg: true,
    description: "Fresh lemon, garden mint, a little sparkle.",
    image:
      "https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=750&q=82",
  },
  {
    id: "garden-combo",
    name: "Garden Lunch for Two",
    category: "Combos",
    price: 799,
    veg: true,
    description: "Paneer tikka, roasted tomato pasta and two mint lemonades.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=750&q=82",
    popular: true,
    spicy: 1,
  },
  {
    id: "feast-combo",
    name: "The Table Feast",
    category: "Combos",
    price: 1499,
    veg: false,
    description:
      "A sharing spread of roast chicken, salad, pasta and two lemonades.",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=750&q=82",
    spicy: 2,
  },
];
function App() {
  const table = new URLSearchParams(location.search).get("table") || "04";
  const [menu, setMenu] = useState(fallback),
    [category, setCategory] = useState("All"),
    [search, setSearch] = useState(""),
    [cart, setCart] = useState({}),
    [orders, setOrders] = useState([]),
    [view, setView] = useState("menu"),
    [staff, setStaff] = useState(false),
    [pin, setPin] = useState(""),
    [staffRole, setStaffRole] = useState("manager"),
    [logged, setLogged] = useState(false),
    [notice, setNotice] = useState(""),
    [paymentQR, setPaymentQR] = useState(""),
    [counterPaid, setCounterPaid] = useState(false),
    [qrTable, setQrTable] = useState("01"),
    [tableQR, setTableQR] = useState(""),
    [sessionId, setSessionId] = useState(""),
    [lang, setLang] = useState("en"),
    [foodFilter, setFoodFilter] = useState("all"),
    [spicyOnly, setSpicyOnly] = useState(false),
    [billSplit, setBillSplit] = useState(1),
    [waiterCalls, setWaiterCalls] = useState([]),
    [feedback, setFeedback] = useState([]),
    [reservations, setReservations] = useState([]),
    [tableOverview, setTableOverview] = useState([]),
    [shift, setShift] = useState(null),
    [callSent, setCallSent] = useState(false),
    [reviewSent, setReviewSent] = useState(false),
    [couponInput, setCouponInput] = useState(""),
    [appliedCoupon, setAppliedCoupon] = useState(null),
    [couponMessage, setCouponMessage] = useState(""),
    [soundOn, setSoundOn] = useState(false),
    [notificationsOn, setNotificationsOn] = useState(false),
    [config, setConfig] = useState({
      restaurantName: "Gather & Grain",
      gstin: "",
      gstRate: 5,
      upiId: "",
      razorpayKeyId: "",
    }),
    [customerPhone, setCustomerPhone] = useState(""),
    [loyalty, setLoyalty] = useState(null);
  const seenOrders = useRef(new Set()),
    ordersLoaded = useRef(false),
    audioContext = useRef(null),
    knownStatuses = useRef(new Map());
  const t = (en, hi) => (lang === "hi" ? hi : en);
  useEffect(() => {
    api("/menu")
      .then(setMenu)
      .catch(() => {});
    api("/config")
      .then(setConfig)
      .catch(() => {});
    api(`/tables/${table}/session`)
      .then((s) => setSessionId(s.sessionId))
      .catch((e) => toast(e.message));
  }, []);
  const items = Object.values(cart),
    count = items.reduce((n, x) => n + x.quantity, 0),
    subtotal = items.reduce((n, x) => n + x.price * x.quantity, 0),
    discount = appliedCoupon?.discount || 0,
    tax = Math.round(
      ((subtotal - discount) * Number(config.gstRate || 0)) / 100,
    ),
    total = subtotal - discount + tax;
  const filtered = useMemo(
    () =>
      menu.filter(
        (x) =>
          (category === "All" || x.category === category) &&
          (foodFilter === "all" || (foodFilter === "veg" ? x.veg : !x.veg)) &&
          (!spicyOnly || Number(x.spicy) > 0) &&
          `${x.name} ${x.description}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [menu, category, search, foodFilter, spicyOnly],
  );
  const add = (item, addOns = [], spiceLevel = item.spicy || 0, note = "") => {
    setAppliedCoupon(null);
    setCouponMessage("");
    const key = `${item.id}::${addOns
      .map((x) => x.name)
      .sort()
      .join("|")}::${spiceLevel}::${note}`;
    setCart((c) => ({
      ...c,
      [key]: {
        ...item,
        cartKey: key,
        addOns,
        spiceLevel,
        note,
        basePrice: item.price,
        price:
          item.price + addOns.reduce((n, x) => n + Number(x.price || 0), 0),
        quantity: (c[key]?.quantity || 0) + 1,
      },
    }));
  };
  const change = (key, n) => {
    setAppliedCoupon(null);
    setCouponMessage("");
    setCart((c) => {
      const next = { ...c };
      if ((next[key]?.quantity || 0) + n <= 0) delete next[key];
      else next[key] = { ...next[key], quantity: next[key].quantity + n };
      return next;
    });
  };
  const toast = (m) => {
    setNotice(m);
    setTimeout(() => setNotice(""), 2600);
  };
  const loadOrders = () =>
    api("/orders")
      .then((data) => {
        console.log("Orders loaded:", data);

        if (
          ordersLoaded.current &&
          audioContext.current &&
          data.some((o) => !seenOrders.current.has(String(o._id)))
        ) {
          const ctx = audioContext.current,
            osc = ctx.createOscillator(),
            gain = ctx.createGain();

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 880;
          gain.gain.value = 0.15;
          osc.start();
          osc.stop(ctx.currentTime + 0.22);
        }

        seenOrders.current = new Set(data.map((o) => String(o._id)));
        ordersLoaded.current = true;
        setOrders(data);
      })
      .catch((error) => {
        console.error("Orders loading failed:", error);
        toast(`Orders loading failed: ${error.message}`);
      });
  const loadStaffData = () => {
    loadOrders();
    api("/waiter-calls")
      .then((data) => {
        console.log("WAITER CALLS API DATA:", data);
        setWaiterCalls(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        console.error("Waiter calls fetch failed:", error);
        toast(`Waiter calls error: ${error.message}`);
      });
    if (staffRole === "manager") {
      api("/staff/menu")
        .then(setMenu)
        .catch(() => {});
      api("/feedback")
        .then(setFeedback)
        .catch(() => {});
    }
    if (["manager", "billing"].includes(staffRole)) {
      api("/reservations")
        .then(setReservations)
        .catch(() => {});
      api("/tables/overview")
        .then(setTableOverview)
        .catch(() => {});
      api("/shifts/current")
        .then(setShift)
        .catch(() => {});
    }
  };
  useEffect(() => {
    if (staff || !sessionId) return;
    const refresh = () => {
      api(`/tables/${table}/orders?sessionId=${sessionId}`)
        .then((data) => {
          for (const order of data) {
            const previous = knownStatuses.current.get(order._id);
            if (
              previous &&
              previous !== "Ready" &&
              order.status === "Ready" &&
              "Notification" in window &&
              Notification.permission === "granted"
            )
              new Notification("Your order is ready", {
                body: `Table ${table} · ${order.orderNo}`,
              });
            knownStatuses.current.set(order._id, order.status);
          }
          setOrders(data);
        })
        .catch(() => {});
      api("/menu")
        .then(setMenu)
        .catch(() => {});
    };
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, [staff, table, sessionId]);
  useEffect(() => {
    if (!staff || !logged) return;
    loadStaffData();
    const timer = setInterval(loadStaffData, 5000);
    return () => clearInterval(timer);
  }, [staff, logged, staffRole]);
  const submitOrder = async () => {
    try {
      const o = await api("/orders", {
        method: "POST",
        body: JSON.stringify({
          table,
          sessionId,
          items,
          couponCode: appliedCoupon?.code || "",
          customerPhone,
        }),
      });
      setCart({});
      setAppliedCoupon(null);
      setCouponInput("");
      setOrders((p) => [o, ...p]);
      toast(`${o.orderNo} · sent to the kitchen`);
    } catch (error) {
      toast(`${error.message} · your items are still in the cart.`);
    }
  };
  const applyCoupon = async () => {
    try {
      const result = await api("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code: couponInput, subtotal }),
      });
      setAppliedCoupon(result);
      setCouponMessage(
        `${result.code} applied · save ${money(result.discount)}`,
      );
    } catch (e) {
      setAppliedCoupon(null);
      setCouponMessage(e.message);
    }
  };
  const enableReadyNotifications = async () => {
    if (!("Notification" in window)) {
      toast("This browser does not support notifications.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      setNotificationsOn(true);
      toast("Ready notifications are enabled while this page is open.");
    } else
      toast("Allow notifications in your browser settings to receive updates.");
  };
  const billItems = orders.filter(
      (o) => Number(o.table) === Number(table) && !o.paid,
    ),
    billTotal = billItems.reduce((n, o) => n + Number(o.total), 0);
  const paymentAmount =
    billSplit > 1 ? Math.round((billTotal / billSplit) * 100) / 100 : billTotal;
  const printBill = () => {
    const w = window.open("", "_blank");
    if (!w) return toast("Allow pop-ups to save your bill.");
    w.document.write(
      `<html><head><title>${config.restaurantName} · Bill</title><style>body{font:16px Arial;max-width:500px;margin:40px auto;color:#193f35}h1{text-align:center;font-family:Georgia}hr{border:0;border-top:1px dashed #999;margin:18px 0}.row{display:flex;justify-content:space-between;margin:10px 0}.muted{color:#68736d;font-size:13px;text-align:center}</style></head><body><h1>${config.restaurantName}</h1><p class="muted">A good meal, shared well.<br>Table ${table} · ${new Date().toLocaleString()}<br>GSTIN: ${config.gstin || "Not configured"}</p><hr/>${billItems.map((o) => `<h3>${o.orderNo}</h3>${o.items.map((i) => `<div class="row"><span>${i.quantity} × ${i.name}</span><b>₹${i.price * i.quantity}</b></div>`).join("")}<div class="row"><span>Subtotal</span><span>₹${o.subtotal}</span></div>${o.discount > 0 ? `<div class="row"><span>Coupon ${o.couponCode}</span><span>−₹${o.discount}</span></div>` : ""}<div class="row"><span>GST (${o.gstRate ?? config.gstRate}%)</span><span>₹${o.tax}</span></div>`).join("<hr/>")}<hr/><div class="row"><strong>Total due</strong><strong>₹${billTotal}</strong></div>${billSplit > 1 ? `<div class="row"><span>Split ${billSplit} ways · each share</span><strong>₹${paymentAmount}</strong></div>` : ""}<div style="text-align:center;margin:22px 0"><h3>Pay ₹${paymentAmount} with UPI</h3><img src="/api/payment-qr?amount=${paymentAmount}" width="170" height="170"><p class="muted">Scan with any UPI app. You can also pay at the counter.</p></div><p class="muted">Thank you for dining with us.</p><script>window.onload=()=>window.print()<\/script></body></html>`,
    );
    w.document.close();
  };
  const openBill = async () => {
    try {
      const current = await api(
        `/tables/${table}/orders?sessionId=${sessionId}`,
      );
      setOrders(current);
      setView("bill");
    } catch (error) {
      toast(error.message);
    }
  };
  const makePayment = async () => {
    try {
      setPaymentQR(await api(`/payment-qr?amount=${paymentAmount}`));
    } catch {
      setPaymentQR("");
    }
  };
  useEffect(() => {
    if (view === "bill" && paymentAmount > 0) makePayment();
  }, [view, paymentAmount]);
  const payAtCounter = async () => {
    const requested = billItems.filter(
      (order) => order.counterPaymentRequested,
    );

    const notRequested = billItems.filter(
      (order) => !order.counterPaymentRequested,
    );

    if (!billItems.length) {
      setCounterPaid(true);
      return toast("This bill is already marked PAID.");
    }

    if (!notRequested.length) {
      return toast(
        "Counter payment request sent. Please pay the staff at the billing counter.",
      );
    }

    try {
      const savedOrders = await Promise.all(
        notRequested.map((order) =>
          api(`/orders/${order._id}/counter-payment-request`, {
            method: "POST",
            body: JSON.stringify({}),
          }),
        ),
      );

      setOrders((previous) =>
        previous.map(
          (order) =>
            savedOrders.find((saved) => saved._id === order._id) || order,
        ),
      );

      toast("Counter payment requested. Please pay at the billing counter.");
    } catch (error) {
      toast(error.message);
    }
  };
  const staffLogin = async (e) => {
    e.preventDefault();
    try {
      const r = await api("/staff-login", {
        method: "POST",
        body: JSON.stringify({ pin, role: staffRole }),
      });
      if (r.ok) {
        sessionStorage.setItem("staffToken", r.token);
        setStaffRole(r.role);
        setLogged(true);
        loadStaffData();
      }
    } catch (error) {
      toast(error.message);
    }
  };
  const enableKitchenSound = async () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioContext.current = new Ctx();
      await audioContext.current.resume();
      setSoundOn(true);
      const osc = audioContext.current.createOscillator();
      osc.connect(audioContext.current.destination);
      osc.start();
      osc.stop(audioContext.current.currentTime + 0.12);
      toast("Kitchen sound alert is on.");
    } catch {
      toast("This browser cannot play kitchen alerts.");
    }
  };
  const exitStaff = async () => {
    await api("/staff-logout", { method: "POST" }).catch(() => {});
    sessionStorage.removeItem("staffToken");
    setStaff(false);
    setLogged(false);
  };
  const updateStatus = async (id, status) => {
    try {
      await api(`/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status } : o)),
      );

      toast(`Order status updated to ${status}`);
      await loadStaffData();
    } catch (error) {
      toast(`Status update failed: ${error.message}`);
    }
  };
  const updateAvailability = async (item) => {
    try {
      const result = await api(`/menu/${item.id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ available: !item.available }),
      });
      setMenu((p) =>
        p.map((x) =>
          x.id === item.id ? { ...x, available: result.available } : x,
        ),
      );
      toast(
        result.available
          ? "Dish is available again."
          : "Dish marked unavailable.",
      );
    } catch (e) {
      toast(e.message);
    }
  };
  const updateStock = async (item, value) => {
    try {
      const result = await api(`/menu/${item.id}/stock`, {
        method: "PATCH",
        body: JSON.stringify({
          stockCount: value === "" ? null : Number(value),
        }),
      });
      setMenu((p) =>
        p.map((x) => (x.id === item.id ? { ...x, ...result } : x)),
      );
      toast(
        result.stockCount === null
          ? "Stock set to unlimited."
          : `${result.stockCount} portion(s) left.`,
      );
    } catch (e) {
      toast(e.message);
    }
  };
  const updateReservation = async (id, status) => {
    await api(`/reservations/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }).catch((e) => toast(e.message));
    setReservations((p) =>
      p.filter((x) => x._id !== id || status === "Confirmed"),
    );
  };
  const changePaid = async (order, paymentMethod, paymentReference = "") => {
    try {
      const saved = await api(`/orders/${order._id}`, {
        method: "PATCH",
        body: JSON.stringify({ paid: true, paymentMethod, paymentReference }),
      });
      setOrders((p) => p.map((x) => (x._id === order._id ? saved : x)));
      toast("Payment recorded.");
    } catch (e) {
      toast(e.message);
    }
  };
  const cancelOrder = async (order) => {
    const reason = window.prompt(`Cancellation reason for ${order.orderNo}:`);
    if (!reason) return;
    try {
      const saved = await api(`/orders/${order._id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      });
      setOrders((p) => p.map((x) => (x._id === order._id ? saved : x)));
      toast(
        saved.refundStatus === "Pending"
          ? "Order cancelled; refund is pending."
          : "Order cancelled and stock restored.",
      );
    } catch (e) {
      toast(e.message);
    }
  };
  const setRefundStatus = async (order, status) => {
    try {
      const saved = await api(`/orders/${order._id}/refund`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setOrders((p) => p.map((x) => (x._id === order._id ? saved : x)));
      toast(`Refund marked ${status.toLowerCase()}.`);
    } catch (e) {
      toast(e.message);
    }
  };
  const openShift = async () => {
    try {
      setShift(await api("/shifts/open", { method: "POST", body: "{}" }));
      toast("Shift opened.");
    } catch (e) {
      toast(e.message);
    }
  };
  const closeShift = async () => {
    if (!window.confirm("Close this shift and save the payment summary?"))
      return;
    try {
      setShift(await api("/shifts/close", { method: "POST", body: "{}" }));
      toast("Shift closed and summary saved.");
    } catch (e) {
      toast(e.message);
    }
  };
  const saveBusinessSettings = async (values) => {
    try {
      const saved = await api("/config", {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      setConfig(saved);
      toast("Restaurant and GST settings saved.");
    } catch (e) {
      toast(e.message);
    }
  };
  const payOnline = async () => {
    try {
      const result = await api("/payments/create-order", {
        method: "POST",
        body: JSON.stringify({ table, sessionId }),
      });
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }
      const checkout = new window.Razorpay({
        key: result.keyId,
        amount: result.amount,
        currency: result.currency,
        name: config.restaurantName,
        description: `Table ${table} bill`,
        order_id: result.id,
        handler: async (response) => {
          try {
            await api("/payments/verify", {
              method: "POST",
              body: JSON.stringify(response),
            });
            await openBill();
            toast("Payment verified. Thank you!");
          } catch (e) {
            toast(e.message);
          }
        },
        theme: { color: "#244d3f" },
      });
      checkout.open();
    } catch (e) {
      toast(e.message);
    }
  };
  const shareWhatsApp = () => {
    const lines = billItems.flatMap((o) => [
      `${o.orderNo} · Table ${table}`,
      ...o.items.map(
        (i) => `${i.quantity} x ${i.name} — ${money(i.price * i.quantity)}`,
      ),
    ]);
    const text = `${config.restaurantName} receipt\n${lines.join("\n")}\nTotal: ${money(billTotal)}\nGSTIN: ${config.gstin || "Not configured"}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };
  const lookupLoyalty = async () => {
    try {
      setLoyalty(await api(`/loyalty/${customerPhone}`));
    } catch (e) {
      toast(e.message);
    }
  };
  const sendReservation = async (data) => {
    try {
      await api("/reservations", {
        method: "POST",
        body: JSON.stringify(data),
      });
      setView("menu");
      toast(
        "Reservation request sent. The restaurant will confirm it shortly.",
      );
    } catch (e) {
      toast(e.message);
    }
  };
  const saveMenuItem = async (id, payload) => {
    try {
      const saved = id
        ? await api(`/menu/${id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await api("/menu", { method: "POST", body: JSON.stringify(payload) });
      setMenu((p) =>
        id ? p.map((x) => (x.id === id ? saved : x)) : [...p, saved],
      );
      toast(id ? "Dish updated." : "Dish added to menu.");
      return true;
    } catch (e) {
      toast(e.message);
      return false;
    }
  };
  const printTicket = (order) => {
    const w = window.open("", "_blank");
    if (!w) return toast("Allow pop-ups to print the kitchen ticket.");
    w.document.write(
      `<html><head><title>${order.orderNo}</title><style>body{font:15px Arial;max-width:360px;margin:25px auto;color:#111}h1{text-align:center;font-size:20px}hr{border:0;border-top:1px dashed #333}.row{display:flex;justify-content:space-between;margin:9px 0}.table{text-align:center;font-size:21px;font-weight:bold}</style></head><body><h1>GATHER & GRAIN<br>KITCHEN TICKET</h1><hr/><p class="table">TABLE ${order.table}</p><p>${order.orderNo} · ${new Date(order.createdAt).toLocaleString()}</p><hr/>${order.items?.map((i) => `<div class="row"><b>${i.quantity} ×</b><span>${i.name}</span></div>`).join("")}<hr/><p>Notes: ____________________</p><script>window.onload=()=>window.print()<\/script></body></html>`,
    );
    w.document.close();
  };
  const printQrCard = () => {
    const w = window.open("", "_blank");
    if (!w) return toast("Allow pop-ups to print the table QR card.");
    w.document.write(
      `<html><head><title>Table ${qrTable} · Gather & Grain</title><style>@page{size:4in 6in;margin:.2in}body{font-family:Arial;color:#244d3f;text-align:center;border:2px solid #d8dfd4;border-radius:18px;padding:25px 12px}h1{font-family:Georgia;margin:10px 0}p{color:#65776a;font-size:14px}.table{font-size:25px;font-weight:bold;letter-spacing:2px}img{width:230px;height:230px}small{color:#718076}</style></head><body><small>GOOD FOOD, SHARED WELL</small><h1>${config.restaurantName}</h1><div class="table">TABLE ${qrTable}</div><p>Scan to browse our menu<br>and order at your table</p><img src="${tableQR}"><p>Take your time. Enjoy your meal.</p><script>window.onload=()=>window.print()<\/script></body></html>`,
    );
    w.document.close();
  };
  const callWaiter = async () => {
    try {
      await api("/waiter-calls", {
        method: "POST",
        body: JSON.stringify({ table, sessionId }),
      });
      setCallSent(true);
      toast(t("Waiter has been notified.", "Waiter ko suchna bhej di hai."));
    } catch (e) {
      toast(e.message);
    }
  };
  const attendCall = async (id) => {
    try {
      await api(`/waiter-calls/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Attended" }),
      });

      setWaiterCalls((prev) => prev.filter((call) => call._id !== id));

      toast("Waiter call marked as attended");
      await loadStaffData();
    } catch (error) {
      toast(`Failed to attend call: ${error.message}`);
    }
  };
  const sendFeedback = async (stars, message) => {
    try {
      await api("/feedback", {
        method: "POST",
        body: JSON.stringify({ table, sessionId, stars, message }),
      });
      setReviewSent(true);
      toast(
        t(
          "Thanks for sharing your feedback!",
          "Aapke feedback ke liye dhanyavaad!",
        ),
      );
    } catch (e) {
      toast(e.message);
    }
  };
  if (staff)
    return (
      <div className="staff-shell">
        <header className="topbar">
          <Brand name={config.restaurantName} />
          <span className="staff-label">
            <span className="live-dot" /> {staffRole} portal
          </span>
          <button className="ghost" onClick={exitStaff}>
            <X size={17} /> Close
          </button>
        </header>
        {!logged ? (
          <form className="login-card" onSubmit={staffLogin}>
            <span className="eyebrow">GATHER & GRAIN</span>
            <div className="login-icon">
              <LockKeyhole />
            </div>
            <h1>Welcome back.</h1>
            <p>Choose your work area and enter its PIN.</p>
            <label>
              Staff area
              <select
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value)}
              >
                <option value="manager">Manager</option>
                <option value="kitchen">Kitchen</option>
                <option value="billing">Billing</option>
                <option value="waiter">Waiter</option>
              </select>
            </label>
            <label>
              Staff PIN
              <input
                autoFocus
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
              />
            </label>
            <button className="primary-btn wide">
              Open dashboard <ArrowRight size={17} />
            </button>
            <small>Use the staff PIN configured by your restaurant.</small>
          </form>
        ) : (
          <main className="dashboard">
            <div className="dashboard-heading">
              <div>
                <span className="eyebrow">SERVICE OVERVIEW</span>
                <h1>Good afternoon.</h1>
                <p>Stay on top of every order as it comes in.</p>
              </div>
              <div className="dashboard-actions">
                <button className="outline-btn" onClick={enableKitchenSound}>
                  {soundOn ? "🔊 Sound on" : "🔔 Enable order sound"}
                </button>
                <button className="outline-btn" onClick={loadStaffData}>
                  ↻ Refresh orders
                </button>
              </div>
            </div>
            <div className="stats">
              <div>
                <span>Active orders</span>
                <strong>
                  {orders.filter((o) => o.status !== "Served").length}
                </strong>
              </div>
              <div>
                <span>Tables ordering</span>
                <strong>
                  {
                    new Set(
                      orders
                        .filter((o) => o.status !== "Served")
                        .map((o) => o.table),
                    ).size
                  }
                </strong>
              </div>
              <div>
                <span>Revenue today</span>
                <strong>
                  {money(
                    orders
                      .filter((o) => o.status === "Served")
                      .reduce((n, o) => n + Number(o.total), 0),
                  )}
                </strong>
              </div>
            </div>
            {["manager", "billing"].includes(staffRole) && (
              <section className="dash-panel">
                <div className="panel-head">
                  <h2>Pending Counter Payments</h2>

                  <span className="count-pill">
                    {
                      orders.filter(
                        (o) =>
                          o.counterPaymentRequested &&
                          !o.paid &&
                          o.status !== "Cancelled",
                      ).length
                    }{" "}
                    Pending
                  </span>
                </div>

                {orders.filter(
                  (o) =>
                    o.counterPaymentRequested &&
                    !o.paid &&
                    o.status !== "Cancelled",
                ).length === 0 ? (
                  <p>No counter payment requests pending.</p>
                ) : (
                  orders
                    .filter(
                      (o) =>
                        o.counterPaymentRequested &&
                        !o.paid &&
                        o.status !== "Cancelled",
                    )
                    .map((o) => (
                      <article className="billing-row" key={o._id}>
                        <div>
                          <b>Table {o.table}</b>
                          <small>
                            {o.orderNo} · {o.items?.length || 0} items
                          </small>
                        </div>

                        <strong>{money(o.total)}</strong>

                        <span className="status">Pending Counter Payment</span>

                        <button
                          className="paid-btn"
                          onClick={async () => {
                            try {
                              await api(`/orders/${o._id}`, {
                                method: "PATCH",
                                body: JSON.stringify({
                                  paid: true,
                                  paymentMethod: "Cash",
                                  paymentReference: "Paid at counter",
                                }),
                              });

                              toast(`Table ${o.table} payment confirmed.`);

                              await loadStaffData();
                            } catch (error) {
                              toast(error.message);
                            }
                          }}
                        >
                          Confirm Cash Payment
                        </button>
                      </article>
                    ))
                )}
              </section>
            )}
            {["manager", "kitchen"].includes(staffRole) && (
              <section className="dash-panel">
                <div className="panel-head">
                  <h2>Kitchen Order Board</h2>
                  <span className="count-pill">
                    {
                      orders.filter(
                        (o) => !["Served", "Cancelled"].includes(o.status),
                      ).length
                    }{" "}
                    Active
                  </span>
                </div>

                {orders
                  .filter((o) => !["Served", "Cancelled"].includes(o.status))
                  .map((o) => (
                    <div className="order-card" key={o._id}>
                      <h3>Table {o.table}</h3>
                      <p>Order Status: {o.status}</p>

                      {o.items?.map((item, index) => (
                        <p key={index}>
                          {item.quantity} × {item.name}
                        </p>
                      ))}

                      <button
                        className="primary-btn"
                        onClick={() =>
                          updateStatus(
                            o._id,
                            o.status === "New"
                              ? "Preparing"
                              : o.status === "Preparing"
                                ? "Ready"
                                : "Served",
                          )
                        }
                      >
                        {o.status === "New"
                          ? "Start Preparing"
                          : o.status === "Preparing"
                            ? "Mark Ready"
                            : "Mark Served"}
                      </button>
                    </div>
                  ))}
              </section>
            )}
            {["manager", "billing"].includes(staffRole) && (
              <>
                <SalesReport orders={orders} />
                <TableOverview
                  tables={tableOverview}
                  onRefresh={loadStaffData}
                />
                <ShiftPanel
                  shift={shift}
                  onOpen={openShift}
                  onClose={closeShift}
                />
              </>
            )}
            {["manager", "kitchen", "billing", "waiter"].includes(
              staffRole,
            ) && (
              <section className="dash-panel">
                <div className="panel-head">
                  <h2>
                    <BellRing size={19} /> Waiter Calls
                  </h2>
                  <span className="count-pill">
                    {waiterCalls.length} Pending
                  </span>
                </div>

                {waiterCalls.length === 0 ? (
                  <p>No pending waiter calls.</p>
                ) : (
                  waiterCalls.map((call) => (
                    <div key={call._id} className="order-card">
                      <div>
                        <strong>Table {call.table}</strong>
                        <p>Customer needs assistance</p>
                      </div>

                      <button
                        className="primary-btn"
                        onClick={() => attendCall(call._id)}
                      >
                        <Check size={16} /> Attended
                      </button>
                    </div>
                  ))
                )}
              </section>
            )}
            {staffRole === "manager" && (
              <>
                <MenuEditor menu={menu} onSave={saveMenuItem} />
                <BusinessSettings
                  config={config}
                  onSave={saveBusinessSettings}
                />
                <ReservationManager
                  reservations={reservations}
                  onUpdate={updateReservation}
                />
                <section className="dash-panel qr-tools">
                  <div className="panel-head">
                    <h2>
                      <QrCode size={19} /> Table QR cards
                    </h2>
                    <span className="count-pill">Scan to open menu</span>
                  </div>
                  <p>
                    Choose a table to make a QR code for its menu. Print the
                    card and place it on the table.
                  </p>
                  <div className="qr-controls">
                    <label>
                      Table number{" "}
                      <select
                        value={qrTable}
                        onChange={(e) => setQrTable(e.target.value)}
                      >
                        {tableOverview.map((t) => (
                          <option
                            key={t.table}
                            value={String(t.table).padStart(2, "0")}
                          >
                            {t.name ||
                              `Table ${String(t.table).padStart(2, "0")}`}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      className="outline-btn"
                      onClick={async () => {
                        try {
                          const qr = await api(`/qr?table=${qrTable}`);
                          setTableQR(qr);
                        } catch (e) {
                          toast(e.message);
                        }
                      }}
                    >
                      Generate QR
                    </button>

                    <button
                      className="primary-btn"
                      onClick={printQrCard}
                      disabled={!tableQR}
                    >
                      Print QR Card
                    </button>
                  </div>
                </section>
              </>
            )}
          </main>
        )}
      </div>
    );

  return (
    <div className="app-shell">
      <div className="announcement">
        <Sparkles size={13} />{" "}
        {t(
          "Made with care, served at your table",
          "Aapki table par pyaar se tayyar",
        )}{" "}
        <span> · </span>{" "}
        {t("Tap, order, enjoy.", "Chunein, order karein, aanand lein.")}
      </div>
      <header className="topbar">
        <Brand name={config.restaurantName} />
        <div className="top-actions">
          <button className="reserve-nav" onClick={() => setView("reserve")}>
            {t("Reserve", "Table book karein")}
          </button>
          <button
            className="lang-toggle"
            onClick={() => setLang((x) => (x === "en" ? "hi" : "en"))}
          >
            {lang === "en" ? "हिंदी" : "English"}
          </button>
          <button
            className="waiter-btn"
            onClick={callWaiter}
            disabled={callSent}
          >
            <BellRing size={15} />
            {callSent
              ? t("Waiter called", "Waiter ko bula liya")
              : t("Call waiter", "Waiter bulayein")}
          </button>
          <div className="table-tag">
            <span className="table-dot" /> TABLE{" "}
            <b>{String(table).padStart(2, "0")}</b>
          </div>
          <button
            className="icon-btn"
            onClick={openBill}
            aria-label="View bill"
          >
            <ReceiptText size={19} />
          </button>
        </div>
      </header>
      {view === "menu" ? (
        <>
          <main className="content">
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">
                  <span className="tiny-line" />{" "}
                  {t("A SEASONAL KITCHEN", "SEASONAL RASOI")}
                </span>
                <h1>
                  {lang === "hi" ? (
                    <>
                      Achha khana.
                      <br />
                      <em>Apno ka saath.</em>
                    </>
                  ) : (
                    <>
                      Good food.
                      <br />
                      <em>Good company.</em>
                    </>
                  )}
                </h1>
                <p>
                  {t(
                    "Thoughtful plates, local ingredients, and a little more time around the table.",
                    "Taaza local ingredients aur apno ke saath sukoon bhara waqt.",
                  )}
                </p>
                <a href="#menu" className="hero-link">
                  {t("Explore the menu", "Menu dekhein")}{" "}
                  <ArrowRight size={16} />
                </a>
              </div>
              <div className="hero-photo">
                <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=88" />
                <div className="photo-note">
                  <span className="note-dot" />
                  <div>
                    <b>Fresh from our kitchen</b>
                    <small>Prepared when you order</small>
                  </div>
                </div>
              </div>
            </section>
            {orders.some((o) => !o.paid) && (
              <section className="order-tracker">
                <strong>
                  {t("Your table orders", "Aapke table ke orders")}
                </strong>
                {orders
                  .filter((o) => !o.paid && o.status !== "Cancelled")
                  .map((o) => (
                    <OrderStatus key={o._id} order={o} />
                  ))}
                {!notificationsOn && (
                  <button
                    className="notify-btn"
                    onClick={enableReadyNotifications}
                  >
                    Enable ready alerts
                  </button>
                )}
              </section>
            )}
            <section className="menu-section" id="menu">
              <div className="menu-heading">
                <div>
                  <span className="eyebrow">
                    {t("THE GOOD STUFF", "MAZEDAAR KHANA")}
                  </span>
                  <h2>
                    {t(
                      "A menu to linger over.",
                      "Aaram se chunein, maze se khaayein.",
                    )}
                  </h2>
                  <p>
                    {t(
                      "Made fresh. Ordered at your own pace.",
                      "Taaza bana hua, aapki marzi se order karein.",
                    )}
                  </p>
                </div>
                <div className="search">
                  <Search size={17} />
                  <input
                    placeholder={t(
                      "Find something lovely",
                      "Kuch achha dhoondhein",
                    )}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="category-row">
                {[
                  "All",
                  "Starters",
                  "Mains",
                  "Desserts",
                  "Drinks",
                  "Combos",
                ].map((c) => (
                  <button
                    className={category === c ? "category active" : "category"}
                    key={c}
                    onClick={() => setCategory(c)}
                  >
                    {lang === "hi"
                      ? {
                          All: "Sabhi",
                          Starters: "Starters",
                          Mains: "Mains",
                          Desserts: "Meetha",
                          Drinks: "Drinks",
                          Combos: "Combo",
                        }[c]
                      : c}
                  </button>
                ))}
                <span className="menu-count">{filtered.length} dishes</span>
              </div>
              <div className="food-filters">
                <span>FILTER</span>
                {[
                  ["all", "All"],
                  ["veg", "Veg"],
                  ["nonveg", "Non-veg"],
                ].map(([key, label]) => (
                  <button
                    className={
                      foodFilter === key ? "filter-chip active" : "filter-chip"
                    }
                    key={key}
                    onClick={() => setFoodFilter(key)}
                  >
                    {lang === "hi"
                      ? { All: "Sabhi", Veg: "Veg", "Non-veg": "Non-veg" }[
                          label
                        ]
                      : label}
                  </button>
                ))}
                <button
                  className={spicyOnly ? "filter-chip active" : "filter-chip"}
                  onClick={() => setSpicyOnly((x) => !x)}
                >
                  <Flame size={12} />
                  {t("Spicy", "Teekha")}
                </button>
              </div>
              <div className="menu-grid">
                {filtered.map((item, i) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                    delay={i * 45}
                    t={t}
                    cartEntries={Object.values(cart).filter(
                      (x) => x.id === item.id,
                    )}
                    onAdd={add}
                    onChange={change}
                  />
                ))}
              </div>
            </section>
            <section className="promise">
              <div>
                <Leaf size={20} />
                <span>
                  <b>A little closer to home</b>
                  <small>Seasonal ingredients, chosen with care.</small>
                </span>
              </div>
              <div>
                <Clock3 size={20} />
                <span>
                  <b>Made fresh, just for you</b>
                  <small>Most dishes are ready in 15–25 mins.</small>
                </span>
              </div>
              <div>
                <UtensilsCrossed size={20} />
                <span>
                  <b>Order as you go</b>
                  <small>Add more whenever you’re ready.</small>
                </span>
              </div>
            </section>
          </main>
          <footer className="footer">
            <Brand name={config.restaurantName} />
            <span>Good meals have a way of bringing us together.</span>
            <button onClick={() => setStaff(true)}>
              <LockKeyhole size={14} /> Staff
            </button>
          </footer>
          {count > 0 && (
            <button className="cart-bar" onClick={() => setView("cart")}>
              <span className="cart-icon">
                <ShoppingBag size={19} />
                <i>{count}</i>
              </span>
              <span>
                <b>{t("View your order", "Aapka order dekhein")}</b>
                <small>
                  {count} {count === 1 ? "item" : "items"} ·{" "}
                  {t("incl. estimated GST", "andaaz GST shaamil")}
                </small>
              </span>
              <strong>{money(total)}</strong>
              <ArrowRight size={18} />
            </button>
          )}
        </>
      ) : view === "reserve" ? (
        <ReservationForm onSubmit={sendReservation} />
      ) : view === "cart" ? (
        <main className="checkout-page">
          <button className="back-link" onClick={() => setView("menu")}>
            <ArrowLeft size={16} /> Back to menu
          </button>
          <div className="checkout-layout">
            <section className="checkout-main">
              <span className="eyebrow">
                TABLE {String(table).padStart(2, "0")}
              </span>
              <h1>
                Your table,
                <br />
                your pace.
              </h1>
              <p className="checkout-sub">
                Review your order. You can always add more later.
              </p>
              {items.map((i) => (
                <div className="cart-line" key={i.cartKey || i.id}>
                  <img src={i.image} />
                  <div className="cart-detail">
                    <b>{i.name}</b>
                    <small>{money(i.price)} each</small>
                    <div className="stepper">
                      <button onClick={() => change(i.cartKey || i.id, -1)}>
                        <Minus size={14} />
                      </button>
                      <b>{i.quantity}</b>
                      <button onClick={() => change(i.cartKey || i.id, 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <strong>{money(i.price * i.quantity)}</strong>
                </div>
              ))}
              <div className="add-more" onClick={() => setView("menu")}>
                <span>
                  <Plus size={16} />
                </span>
                <div>
                  <b>Fancy a little more?</b>
                  <small>You can place another order any time.</small>
                </div>
                <ArrowRight size={17} />
              </div>
            </section>
            <aside className="summary-card">
              <div className="summary-heading">
                <span>YOUR ORDER</span>
                <span>TABLE {String(table).padStart(2, "0")}</span>
              </div>
              <div className="summary-items">
                {items.map((i) => (
                  <div key={i.cartKey || i.id}>
                    <span>
                      {i.quantity} × {i.name}
                    </span>
                    <span>{money(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="loyalty-box">
                <label>
                  Phone for loyalty points (optional)
                  <input
                    inputMode="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      setLoyalty(null);
                    }}
                    placeholder="10 digit mobile number"
                  />
                </label>
                <button className="outline-btn" onClick={lookupLoyalty}>
                  Check points
                </button>
                {loyalty && (
                  <small>
                    You have <b>{loyalty.points}</b> points · earn 1 point per
                    ₹100 paid
                  </small>
                )}
              </div>
              <div className="coupon-box">
                <div>
                  <input
                    placeholder="Coupon code"
                    value={couponInput}
                    onChange={(e) =>
                      setCouponInput(e.target.value.toUpperCase())
                    }
                  />
                  <button onClick={applyCoupon}>Apply</button>
                </div>
                <small className={appliedCoupon ? "coupon-success" : ""}>
                  {couponMessage || "Try WELCOME10 · GRAIN15 · SWEET100"}
                </small>
              </div>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row discount-row">
                  <span>Coupon {appliedCoupon.code}</span>
                  <span>− {money(discount)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>
                  GST <small>({config.gstRate}%)</small>
                </span>
                <span>{money(tax)}</span>
              </div>
              <div className="summary-total">
                <b>Total</b>
                <b>{money(total)}</b>
              </div>
              <button className="primary-btn wide" onClick={submitOrder}>
                Send to the kitchen <ArrowRight size={17} />
              </button>
              <div className="secure-note">
                <Check size={14} /> No account needed. Pay when you’re ready.
              </div>
            </aside>
          </div>
        </main>
      ) : (
        <main className="checkout-page">
          <button className="back-link" onClick={() => setView("menu")}>
            <ArrowLeft size={16} /> Back to menu
          </button>
          <div className="bill-layout">
            <section className="checkout-main">
              <span className="eyebrow">
                TABLE {String(table).padStart(2, "0")} · YOUR VISIT
              </span>
              <h1>
                Everything
                <br />
                on the table.
              </h1>
              <p className="checkout-sub">
                Your orders so far, all in one place.
              </p>
              {billItems.length ? (
                billItems.map((o) => (
                  <article className="bill-order" key={o._id}>
                    <div className="bill-order-head">
                      <b>{o.orderNo}</b>
                      <span>
                        {new Date(o.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        · {o.status}
                      </span>
                    </div>
                    {o.items?.map((i, index) => (
                      <div className="bill-line" key={`${i.id}-${index}`}>
                        <span>
                          {i.quantity} × {i.name}
                          {i.addOns?.length > 0 && (
                            <small>
                              {" "}
                              · {i.addOns.map((a) => a.name).join(", ")}
                            </small>
                          )}
                          {i.note && <small> · {i.note}</small>}
                        </span>
                        <span>{money(i.price * i.quantity)}</span>
                      </div>
                    ))}
                    <div className="bill-line subtle">
                      <span>Subtotal · GST included below</span>
                      <span>{money(o.subtotal)}</span>
                    </div>
                    {o.discount > 0 && (
                      <div className="bill-line subtle discount-row">
                        <span>Coupon {o.couponCode}</span>
                        <span>− {money(o.discount)}</span>
                      </div>
                    )}
                    <div className="bill-line subtle">
                      <span>GST ({o.gstRate ?? config.gstRate}%)</span>
                      <span>{money(o.tax)}</span>
                    </div>
                    <div className="bill-line bill-total">
                      <b>Order total</b>
                      <b>{money(o.total)}</b>
                    </div>
                  </article>
                ))
              ) : (
                <div className="bill-empty">
                  <ReceiptText size={27} />
                  <h3>No orders yet</h3>
                  <p>Once you place an order, it’ll be ready here.</p>
                  <button
                    className="outline-btn"
                    onClick={() => setView("menu")}
                  >
                    Browse the menu <ArrowRight size={15} />
                  </button>
                </div>
              )}
              <button className="add-more" onClick={() => setView("menu")}>
                <span>
                  <Plus size={16} />
                </span>
                <div>
                  <b>Still room for something?</b>
                  <small>Place another order whenever you like.</small>
                </div>
                <ArrowRight size={17} />
              </button>
            </section>
            <FeedbackForm
              language={lang}
              sent={reviewSent}
              onSubmit={sendFeedback}
            />
            <aside className="summary-card payment-card">
              <div className="summary-heading">
                <span>SETTLE UP</span>
                <span>TABLE {String(table).padStart(2, "0")}</span>
              </div>
              <h2>{money(billTotal)}</h2>
              <p>
                {t(
                  "One bill for everything you’ve ordered today.",
                  "Aaj ke sabhi orders ka ek bill.",
                )}
              </p>
              <div className="split-control">
                <span>{t("Split this bill", "Bill baantein")}</span>
                <div>
                  <button
                    onClick={() => setBillSplit((n) => Math.max(1, n - 1))}
                    disabled={billSplit <= 1}
                  >
                    −
                  </button>
                  <b>{billSplit}</b>
                  <button
                    onClick={() => setBillSplit((n) => Math.min(20, n + 1))}
                    disabled={billSplit >= 20}
                  >
                    +
                  </button>
                </div>
                <small>
                  {t("people", "log")} · {money(paymentAmount)}{" "}
                  {t("each", "har ek")}
                </small>
              </div>

              {billTotal > 0 && (
                <div className="payment-qr">
                  {paymentQR ? (
                    <img src={paymentQR} alt="UPI Payment QR Code" />
                  ) : (
                    <div className="qr-placeholder">
                      <QrCode size={72} />
                    </div>
                  )}

                  <span>
                    {t(
                      "Scan to pay with any UPI app",
                      "Kisi bhi UPI app se scan karein",
                    )}
                  </span>

                  <small>
                    {t(
                      "Amount is pre-filled · GST included",
                      "Rakam pehle se bhari hai · GST shaamil",
                    )}
                  </small>
                </div>
              )}

              <button
                className="primary-btn wide"
                onClick={() =>
                  toast(
                    "Scan the amount-filled UPI QR code above to pay online.",
                  )
                }
              >
                {(counterPaid || billItems.length === 0) && (
                  <div
                    className="status status-paid"
                    style={{ margin: "12px 0", padding: "8px 12px" }}
                  >
                    ✓ PAID
                  </div>
                )}
                Pay Online · Scan UPI QR
              </button>

              <button className="outline-btn wide" onClick={payAtCounter}>
                Pay at Counter
              </button>

              <button className="outline-btn wide" onClick={shareWhatsApp}>
                Share receipt on WhatsApp
              </button>
              <button className="primary-btn wide" onClick={printBill}>
                <Download size={16} /> Download your bill
              </button>
              <button
                className="outline-btn wide"
                onClick={() => window.print()}
              >
                <Printer size={16} /> Print bill
              </button>
              <div className="secure-note">
                <Check size={14} /> You can also settle at the billing counter.
              </div>
            </aside>
          </div>
        </main>
      )}
      <div className="toast" aria-live="polite" data-show={!!notice}>
        {notice}
      </div>
    </div>
  );
}
function FeedbackForm({ language, sent, onSubmit }) {
  const [stars, setStars] = useState(5),
    [message, setMessage] = useState("");
  if (sent)
    return (
      <div className="feedback-card">
        <Check size={18} />
        <b>
          {language === "hi"
            ? "Aapke feedback ke liye dhanyavaad!"
            : "Thanks for sharing your feedback!"}
        </b>
      </div>
    );
  return (
    <form
      className="feedback-card"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(stars, message);
      }}
    >
      <b>
        {language === "hi" ? "Aapka khana kaisa tha?" : "How was your meal?"}
      </b>
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            aria-label={`${n} stars`}
            onClick={() => setStars(n)}
          >
            <Star
              size={20}
              fill={n <= stars ? "#d59b49" : "transparent"}
              color={n <= stars ? "#d59b49" : "#b9beb5"}
            />
          </button>
        ))}
      </div>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        maxLength={500}
        placeholder={
          language === "hi"
            ? "Koi sujhav? (optional)"
            : "Any suggestions? (optional)"
        }
      />
      <button className="outline-btn">
        {language === "hi" ? "Feedback bhejein" : "Send feedback"}
      </button>
    </form>
  );
}
function MenuEditor({ menu, onSave }) {
  const empty = {
    name: "",
    category: "Mains",
    price: "",
    description: "",
    image: "",
    veg: true,
    popular: false,
    spicy: 0,
    allergens: [],
    stockCount: "",
    active: true,
    addOns: [],
  };
  const [draft, setDraft] = useState(empty),
    [editing, setEditing] = useState("");
  const start = (item) => {
    setEditing(item.id);
    setDraft({
      ...item,
      allergenText: (item.allergens || []).join(", "),
      addOnText: (item.addOns || [])
        .map((a) => `${a.name}:${a.price}`)
        .join(", "),
    });
  };
  return (
    <section className="dash-panel menu-editor">
      <div className="panel-head">
        <h2>
          <UtensilsCrossed size={19} /> Menu editor
        </h2>
        <span className="count-pill">Add or update dishes</span>
      </div>
      <form
        className="menu-edit-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const payload = {
            ...draft,
            price: Number(draft.price),
            stockCount:
              draft.stockCount === "" ||
              draft.stockCount === null ||
              draft.stockCount === undefined
                ? null
                : Number(draft.stockCount),
            allergens: String(draft.allergenText || "")
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
            addOns: String(draft.addOnText || "")
              .split(",")
              .map((x) => {
                const [name, price] = x.split(":");
                return name?.trim()
                  ? { name: name.trim(), price: Number(price) || 0 }
                  : null;
              })
              .filter(Boolean),
          };
          delete payload.allergenText;
          delete payload.addOnText;
          const saved = await onSave(editing, payload);
          if (saved) {
            setDraft(empty);
            setEditing("");
          }
        }}
      >
        <input
          required
          placeholder="Dish name"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
        <select
          value={draft.category}
          onChange={(e) => setDraft({ ...draft, category: e.target.value })}
        >
          {["Starters", "Mains", "Desserts", "Drinks", "Combos"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <input
          required
          type="number"
          min="1"
          placeholder="Price ₹"
          value={draft.price}
          onChange={(e) => setDraft({ ...draft, price: e.target.value })}
        />
        <input
          placeholder="Photo URL"
          value={draft.image || ""}
          onChange={(e) => setDraft({ ...draft, image: e.target.value })}
        />
        <textarea
          placeholder="Short description"
          value={draft.description || ""}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
        <input
          placeholder="Allergens (comma separated)"
          value={draft.allergenText || ""}
          onChange={(e) => setDraft({ ...draft, allergenText: e.target.value })}
        />
        <input
          placeholder="Add-ons: Extra cheese:50, Sauce:25"
          value={draft.addOnText || ""}
          onChange={(e) => setDraft({ ...draft, addOnText: e.target.value })}
        />
        <input
          type="number"
          min="0"
          placeholder="Stock portions (blank = unlimited)"
          value={draft.stockCount ?? ""}
          onChange={(e) => setDraft({ ...draft, stockCount: e.target.value })}
        />
        <label>
          <input
            type="checkbox"
            checked={!!draft.veg}
            onChange={(e) => setDraft({ ...draft, veg: e.target.checked })}
          />{" "}
          Vegetarian
        </label>
        <label>
          <input
            type="checkbox"
            checked={!!draft.popular}
            onChange={(e) => setDraft({ ...draft, popular: e.target.checked })}
          />{" "}
          Chef special
        </label>
        <label>
          Spice{" "}
          <select
            value={draft.spicy || 0}
            onChange={(e) =>
              setDraft({ ...draft, spicy: Number(e.target.value) })
            }
          >
            <option value={0}>Mild</option>
            <option value={1}>Low</option>
            <option value={2}>Medium</option>
            <option value={3}>Hot</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={draft.active !== false}
            onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
          />{" "}
          Show on menu
        </label>
        <button className="primary-btn">
          {editing ? "Save dish" : "Add dish"}
        </button>
        {editing && (
          <button
            type="button"
            className="outline-btn"
            onClick={() => {
              setEditing("");
              setDraft(empty);
            }}
          >
            Cancel
          </button>
        )}
      </form>
      <div className="menu-edit-list">
        {menu.map((item) => (
          <div key={item.id}>
            <span>
              <b>{item.name}</b>
              <small>
                {item.category} · {money(item.price)}
                {item.stockCount === null || item.stockCount === undefined
                  ? " · unlimited"
                  : " · counted stock"}
                {item.active === false ? " · hidden from guests" : ""}
              </small>
            </span>
            <button className="outline-btn" onClick={() => start(item)}>
              Edit
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
function SalesReport({ orders }) {
  const today = new Date().toLocaleDateString();
  const todays = orders.filter(
    (o) => new Date(o.createdAt).toLocaleDateString() === today,
  );
  const gross = todays.reduce((n, o) => n + Number(o.total), 0),
    paid = todays
      .filter((o) => o.paid)
      .reduce((n, o) => n + Number(o.total), 0);
  const dishes = {};
  todays.forEach((o) =>
    o.items?.forEach(
      (i) => (dishes[i.name] = (dishes[i.name] || 0) + Number(i.quantity)),
    ),
  );
  const top = Object.entries(dishes).sort((a, b) => b[1] - a[1])[0];
  const csv = () => {
    const rows = [
      ["Order", "Table", "Time", "Items", "Total", "Paid"],
      ...todays.map((o) => [
        o.orderNo,
        o.table,
        new Date(o.createdAt).toLocaleTimeString(),
        o.items?.map((i) => `${i.quantity} x ${i.name}`).join("; "),
        o.total,
        o.paid ? "Yes" : "No",
      ]),
    ];
    const blob = new Blob(
        [
          rows
            .map((r) =>
              r.map((x) => `"${String(x).replaceAll('"', '""')}"`).join(","),
            )
            .join("\n"),
        ],
        { type: "text/csv" },
      ),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = `sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="sales-report">
      <div>
        <small>TODAY · {today}</small>
        <b>{money(gross)}</b>
        <span>Sales · {todays.length} orders</span>
      </div>
      <div>
        <small>PAID</small>
        <b>{money(paid)}</b>
        <span>{money(gross - paid)} outstanding</span>
      </div>
      <div>
        <small>TOP DISH</small>
        <b>{top?.[0] || "—"}</b>
        <span>{top ? `${top[1]} sold` : "No dishes yet"}</span>
      </div>
      <button className="outline-btn" onClick={csv}>
        Download CSV report
      </button>
    </section>
  );
}
function ReservationForm({ onSubmit }) {
  const [data, setData] = useState({
    name: "",
    phone: "",
    date: "",
    time: "19:00",
    partySize: 2,
    note: "",
  });
  return (
    <main className="reservation-page">
      <button className="back-link" onClick={() => location.reload()}>
        <ArrowLeft size={16} /> Back to menu
      </button>
      <form
        className="reservation-card"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit({ ...data, partySize: Number(data.partySize) });
        }}
      >
        <span className="eyebrow">A PLACE AT OUR TABLE</span>
        <h1>Make a reservation.</h1>
        <p>Send a request and our team will confirm your table.</p>
        <label>
          Your name
          <input
            required
            maxLength={80}
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
          />
        </label>
        <label>
          Phone number
          <input
            required
            inputMode="tel"
            minLength={10}
            value={data.phone}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
          />
        </label>
        <div className="reservation-fields">
          <label>
            Date
            <input
              required
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={data.date}
              onChange={(e) => setData({ ...data, date: e.target.value })}
            />
          </label>
          <label>
            Time
            <input
              required
              type="time"
              value={data.time}
              onChange={(e) => setData({ ...data, time: e.target.value })}
            />
          </label>
          <label>
            Guests
            <select
              value={data.partySize}
              onChange={(e) => setData({ ...data, partySize: e.target.value })}
            >
              {Array.from({ length: 20 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Note for the restaurant
          <textarea
            maxLength={300}
            value={data.note}
            onChange={(e) => setData({ ...data, note: e.target.value })}
            placeholder="Occasion, seating request…"
          />
        </label>
        <button className="primary-btn wide">
          Request a table <ArrowRight size={16} />
        </button>
      </form>
    </main>
  );
}
function ReservationManager({ reservations, onUpdate }) {
  return (
    <section className="dash-panel reservations-panel">
      <div className="panel-head">
        <h2>
          <Clock3 size={19} /> Reservations
        </h2>
        <span className="count-pill">{reservations.length} upcoming</span>
      </div>
      {reservations.length ? (
        reservations.map((r) => (
          <div className="reservation-row" key={r._id}>
            <span>
              <b>
                {r.name} · {r.partySize} guests
              </b>
              <small>
                {r.date} at {r.time} · {r.phone}
              </small>
              {r.note && <small>{r.note}</small>}
            </span>
            <div>
              <button
                className="outline-btn"
                onClick={() => onUpdate(r._id, "Confirmed")}
              >
                Confirm
              </button>
              <button
                className="decline-btn"
                onClick={() => onUpdate(r._id, "Declined")}
              >
                Decline
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="empty slim">
          <Clock3 size={23} />
          <p>No upcoming reservation requests.</p>
        </div>
      )}
    </section>
  );
}
function BusinessSettings({ config, onSave }) {
  const [draft, setDraft] = useState(config);
  useEffect(() => setDraft(config), [config]);
  return (
    <section className="dash-panel business-settings">
      <div className="panel-head">
        <h2>
          <ReceiptText size={19} /> Restaurant & GST
        </h2>
        <span className="count-pill">Invoice settings</span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(draft);
        }}
      >
        <label>
          Restaurant name
          <input
            value={draft.restaurantName || ""}
            onChange={(e) =>
              setDraft({ ...draft, restaurantName: e.target.value })
            }
          />
        </label>
        <label>
          GSTIN
          <input
            maxLength={15}
            value={draft.gstin || ""}
            onChange={(e) =>
              setDraft({ ...draft, gstin: e.target.value.toUpperCase() })
            }
          />
        </label>
        <label>
          GST rate (%)
          <input
            type="number"
            min="0"
            max="28"
            step="0.1"
            value={draft.gstRate ?? 5}
            onChange={(e) =>
              setDraft({ ...draft, gstRate: Number(e.target.value) })
            }
          />
        </label>
        <label>
          Restaurant UPI ID
          <input
            required
            placeholder="yourrestaurant@upi"
            value={draft.upiId || ""}
            onChange={(e) =>
              setDraft({ ...draft, upiId: e.target.value.trim() })
            }
          />
        </label>
        <small>
          Bill QR mein isi UPI ID aur exact payable amount ka payment link
          rahega.
        </small>
        <button className="primary-btn">Save settings</button>
      </form>
    </section>
  );
}
function StaffExtras({ menu, calls, feedback, onStock, onAttended, role }) {
  return (
    <div className="staff-extras">
      {role === "manager" && (
        <section className="dash-panel stock-panel">
          <div className="panel-head">
            <h2>
              <Leaf size={19} /> Menu availability
            </h2>
            <span className="count-pill">Toggle sold-out dishes</span>
          </div>
          <div className="stock-grid">
            {menu
              .filter((i) => i.active !== false)
              .map((item) => (
                <div className="stock-row" key={item.id}>
                  <span>
                    <b>{item.name}</b>
                    <small>
                      {item.category} · {money(item.price)}
                    </small>
                  </span>
                  <button
                    className={
                      item.available === false
                        ? "stock-toggle unavailable"
                        : "stock-toggle"
                    }
                    onClick={() => onStock(item)}
                  >
                    {item.available === false ? "Unavailable" : "Available"}
                  </button>
                </div>
              ))}
          </div>
          <p>
            Sold-out dishes stay on the menu with an unavailable label and
            cannot be ordered.
          </p>
        </section>
      )}
      <section className="dash-panel">
        <div className="panel-head">
          <h2>
            <BellRing size={19} /> Waiter requests
          </h2>
          <span className="count-pill">{calls.length} waiting</span>
        </div>
        {calls.length ? (
          calls.map((c) => (
            <div className="request-row" key={c._id}>
              <span>
                <b>Table {c.table}</b>
                <small>
                  {new Date(c.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </small>
              </span>
              <button className="outline-btn" onClick={() => onAttended(c._id)}>
                Mark attended
              </button>
            </div>
          ))
        ) : (
          <div className="empty slim">
            <BellRing size={23} />
            <p>No one is waiting for help.</p>
          </div>
        )}
        {role === "manager" && (
          <>
            <div className="panel-head review-heading">
              <h2>
                <Star size={18} /> Guest feedback
              </h2>
              <span className="count-pill">{feedback.length} reviews</span>
            </div>
            {feedback.slice(0, 5).map((f) => (
              <div className="review-row" key={f._id}>
                <span>
                  Table {f.table} · {"★".repeat(f.stars)}
                  {"☆".repeat(5 - f.stars)}
                </span>
                <p>{f.message || "No written note."}</p>
              </div>
            ))}
          </>
        )}
      </section>
    </div>
  );
}
function OrderStatus({ order }) {
  const steps = ["New", "Preparing", "Ready", "Served"];
  const position = steps.indexOf(order.status);

  const statusText = {
    New: "Order received",
    Preparing: "Your food is being prepared",
    Ready: "Your food is ready",
    Served: "Enjoy your meal!",
  };

  return (
    <div className="tracker-item">
      <b>{order.orderNo}</b>
      <span>{statusText[order.status] || order.status}</span>

      <div className="tracker-progress">
        {steps.map((step, index) => (
          <i key={step} className={position >= index ? "done" : ""} />
        ))}
      </div>
    </div>
  );
}
function FoodCard({ item, delay, t, cartEntries, onAdd, onChange }) {
  const [open, setOpen] = useState(false),
    [selected, setSelected] = useState([]),
    [spice, setSpice] = useState(Number(item.spicy) || 0),
    [note, setNote] = useState("");
  const entry = cartEntries[0],
    quantity = cartEntries.reduce((n, x) => n + x.quantity, 0);
  const toggle = (a) =>
    setSelected((xs) =>
      xs.some((x) => x.name === a.name)
        ? xs.filter((x) => x.name !== a.name)
        : [...xs, a],
    );
  return (
    <article
      className={`food-card ${item.available === false ? "sold-out" : ""}`}
      style={{ "--delay": `${delay}ms` }}
    >
      <div className="food-image">
        <img src={item.image} loading="lazy" />
        {item.available === false && (
          <span className="sold-out-badge">
            {t("Currently unavailable", "Abhi uplabdh nahi")}
          </span>
        )}
        <div
          className={`veg-mark ${item.veg ? "" : "nonveg"}`}
          title={item.veg ? "Vegetarian" : "Non-vegetarian"}
        >
          <i />
        </div>
        {item.popular && (
          <span className="popular">{t("CHEF SPECIAL", "CHEF KI PASAND")}</span>
        )}
      </div>
      <div className="food-info">
        <div className="food-title">
          <h3>{item.name}</h3>
          <span>{money(item.price)}</span>
        </div>
        <p>{item.description}</p>
        {item.allergens?.length > 0 && (
          <div className="allergen-list">
            <span>Contains</span>
            {item.allergens.map((a) => (
              <i key={a}>{a}</i>
            ))}
          </div>
        )}
        <div className="food-bottom">
          <span className="food-category">
            {item.category}
            {Number(item.spicy) > 0 && (
              <span className="spice-mark">
                <Flame size={11} />
                {"🌶".repeat(Math.min(3, Number(item.spicy)))}
              </span>
            )}
          </span>
          {item.available === false ? (
            <button className="sold-out-button" disabled>
              {t("Unavailable", "Nahi hai")}
            </button>
          ) : quantity > 0 ? (
            <div className="stepper">
              <button onClick={() => onChange(entry.cartKey, -1)}>
                <Minus size={14} />
              </button>
              <b>{quantity}</b>
              <button onClick={() => setOpen((x) => !x)}>
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button className="add-btn" onClick={() => setOpen((x) => !x)}>
              {t("Customize & add", "Customize karein")} <Plus size={14} />
            </button>
          )}
        </div>
        {open && item.available !== false && (
          <div className="dish-options">
            {(item.addOns || []).map((a) => (
              <label key={a.name}>
                <input
                  type="checkbox"
                  checked={selected.some((x) => x.name === a.name)}
                  onChange={() => toggle(a)}
                />
                <span>{a.name}</span>
                <b>{a.price ? `+ ${money(a.price)}` : "Included"}</b>
              </label>
            ))}
            <label>
              Spice level
              <select
                value={spice}
                onChange={(e) => setSpice(Number(e.target.value))}
              >
                <option value={0}>Mild</option>
                <option value={1}>Low</option>
                <option value={2}>Medium</option>
                <option value={3}>Hot</option>
              </select>
            </label>
            <input
              maxLength={120}
              placeholder="Special request (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              className="primary-btn wide"
              onClick={() => {
                onAdd(item, selected, spice, note);
                setOpen(false);
                setSelected([]);
                setNote("");
              }}
            >
              Add{" "}
              {money(
                item.price +
                  selected.reduce((n, x) => n + Number(x.price || 0), 0),
              )}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function TableOverview({ tables, onRefresh }) {
  const [tableNo, setTableNo] = useState("");
  const [tableName, setTableName] = useState("");
  const [saving, setSaving] = useState(false);

  const addTable = async (e) => {
    e.preventDefault();

    const number = Number(tableNo);

    if (!Number.isInteger(number) || number < 1 || number > 100) {
      alert("Table number 1 se 100 ke beech hona chahiye.");
      return;
    }

    if (tables.some((t) => Number(t.table) === number)) {
      alert("Ye table pehle se added hai.");
      return;
    }

    try {
      setSaving(true);

      await api("/tables", {
        method: "POST",
        body: JSON.stringify({
          table: number,
          name: tableName.trim() || `Table ${String(number).padStart(2, "0")}`,
        }),
      });

      setTableNo("");
      setTableName("");
      await onRefresh();
      alert("Table successfully added!");
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteTable = async (table) => {
    if (!window.confirm(`Table ${table} delete karna hai?`)) return;

    try {
      await api(`/tables/${table}`, {
        method: "DELETE",
      });

      await onRefresh();
      alert("Table deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <section className="dash-panel">
      <div className="panel-head">
        <h2>Table floor</h2>
        <span className="count-pill">
          {tables.filter((t) => t.status === "Busy").length} busy ·{" "}
          {tables.filter((t) => t.status === "Available").length} available
        </span>
      </div>

      <form
        onSubmit={addTable}
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "20px",
        }}
      >
        <input
          type="number"
          min="1"
          max="100"
          required
          placeholder="Table number"
          value={tableNo}
          onChange={(e) => setTableNo(e.target.value)}
        />

        <input
          type="text"
          placeholder="Table name (optional)"
          value={tableName}
          onChange={(e) => setTableName(e.target.value)}
        />

        <button className="primary-btn" disabled={saving}>
          {saving ? "Adding..." : "+ Add Table"}
        </button>
      </form>

      <div className="floor-grid">
        {tables.map((t) => (
          <article
            className={`floor-table ${t.status === "Busy" ? "busy" : ""}`}
            key={t.table}
          >
            <b>{t.name || `Table ${String(t.table).padStart(2, "0")}`}</b>
            <span>{t.status}</span>

            <small>
              {t.orders
                ? `${t.orders} orders · ${money(t.unpaid)} due`
                : t.latestStatus || "Ready for guests"}
            </small>

            {t.status !== "Busy" && (
              <button
                className="decline-btn"
                onClick={() => deleteTable(t.table)}
              >
                Delete
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
function ShiftPanel({ shift, onOpen, onClose }) {
  const s = shift?.preview || shift?.summary;
  return (
    <section className="dash-panel shift-panel">
      <div className="panel-head">
        <h2>Shift closing</h2>
        <span className="count-pill">
          {shift?.open
            ? "Shift open"
            : shift?.status === "Closed"
              ? "Last shift closed"
              : "No shift open"}
        </span>
      </div>
      {s && (
        <div className="shift-totals">
          <div>
            <small>Total sales</small>
            <b>{money(s.gross)}</b>
          </div>
          <div>
            <small>Cash</small>
            <b>{money(s.cash)}</b>
          </div>
          <div>
            <small>UPI</small>
            <b>{money(s.upi)}</b>
          </div>
          <div>
            <small>Online</small>
            <b>{money(s.online)}</b>
          </div>
          <div>
            <small>Unpaid</small>
            <b>{money(s.unpaid)}</b>
          </div>
          <div>
            <small>Paid orders</small>
            <b>{s.orderCount}</b>
          </div>
          <div>
            <small>Cancelled</small>
            <b>{s.cancelled}</b>
          </div>
        </div>
      )}
      {shift?.open ? (
        <button className="primary-btn" onClick={onClose}>
          Close shift & save report
        </button>
      ) : (
        <button className="outline-btn" onClick={onOpen}>
          Open new shift
        </button>
      )}
    </section>
  );
}
function BillingRow({ order, onPaid, onCancel, onRefund }) {
  const [method, setMethod] = useState("Cash"),
    [reference, setReference] = useState("");
  return (
    <article
      className={`billing-row ${order.status === "Cancelled" ? "cancelled" : ""}`}
    >
      <div>
        <b>Table {order.table}</b>
        <small>
          {order.orderNo} · {order.items?.length} items
        </small>
      </div>
      <strong>{money(order.total)}</strong>
      <span
        className={`status status-${order.paid ? "paid" : order.status.toLowerCase().replace(" ", "-")}`}
      >
        {order.paid ? "Paid" : order.status}
      </span>
      {order.status === "Cancelled" ? (
        <div className="refund-control">
          <small>
            {order.cancelReason} · Refund: {order.refundStatus || "None"}
          </small>
          {order.refundStatus === "Pending" && (
            <button
              className="outline-btn"
              onClick={() => onRefund(order, "Refunded")}
            >
              Mark refunded
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="payment-entry">
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option>Cash</option>
              <option>UPI</option>
              <option>Razorpay</option>
            </select>
            {method === "UPI" && (
              <input
                placeholder="UPI UTR / reference"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            )}
          </div>
          <div className="billing-actions">
            {!order.paid && (
              <button
                className="paid-btn"
                onClick={() => onPaid(order, method, reference)}
              >
                Record payment
              </button>
            )}
            <button className="decline-btn" onClick={() => onCancel(order)}>
              Cancel order
            </button>
          </div>
        </>
      )}
    </article>
  );
}
function Brand({ name = "Gather & Grain" }) {
  return (
    <a className="brand" href="/">
      <span className="brand-symbol">
        <UtensilsCrossed size={18} />
      </span>
      <span>
        <b>{name}</b>
        <small>GOOD FOOD, SHARED WELL</small>
      </span>
    </a>
  );
}
createRoot(document.getElementById("root")).render(<App />);
