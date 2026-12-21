import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import QRCode from "qrcode";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
app.use(cors());
app.use(
  express.json({
    verify: (req, res, buffer) => {
      req.rawBody = Buffer.from(buffer);
    },
  }),
);
app.disable("x-powered-by");
app.set("trust proxy", 1);
const menu = [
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
    allergens: ["Dairy", "Wheat"],
  },
  {
    id: "arancini",
    name: "Wild Mushroom Arancini",
    category: "Starters",
    price: 285,
    veg: true,
    description: "Crisp risotto bites, truffle mayo, parmesan.",
    image:
      "https://images.unsplash.com/photo-1633436375795-12b3b7d5bbd1?auto=format&fit=crop&w=750&q=82",
    allergens: ["Dairy", "Wheat"],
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
    popular: true,
    spicy: 2,
    allergens: ["Dairy"],
  },
  {
    id: "salad",
    name: "Pear & Walnut Salad",
    category: "Starters",
    price: 295,
    veg: true,
    description: "Peppery greens, poached pear, walnut, honey mustard.",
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
    allergens: ["Dairy"],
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
    allergens: ["Wheat"],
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
    spicy: 1,
  },
  {
    id: "fish",
    name: "Coastal Fish Curry",
    category: "Mains",
    price: 565,
    veg: false,
    description: "Day-catch fish, coconut curry, steamed rice.",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=750&q=82",
    spicy: 3,
    allergens: ["Fish", "Coconut"],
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
    popular: true,
    allergens: ["Egg", "Dairy"],
  },
  {
    id: "panna",
    name: "Vanilla Panna Cotta",
    category: "Desserts",
    price: 235,
    veg: true,
    description: "Silky vanilla cream, seasonal berries.",
    image:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=750&q=82",
    allergens: ["Dairy"],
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
    id: "coffee",
    name: "Cold Brew Coffee",
    category: "Drinks",
    price: 165,
    veg: true,
    description: "Slow-steeped single origin, served over ice.",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=750&q=82",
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
const coupons = {
  WELCOME10: { type: "percent", value: 10, min: 300, max: 250 },
  GRAIN15: { type: "percent", value: 15, min: 700, max: 500 },
  SWEET100: { type: "fixed", value: 100, min: 1000, max: 100 },
};
const businessDefaults = {
  restaurantName: process.env.RESTAURANT_NAME || "Gather & Grain",
  gstin: process.env.GSTIN || "",
  gstRate: Number(process.env.GST_RATE || 5),
  upiId: process.env.UPI_ID || "",
  currency: "INR",
};
let memoryOrders = [];
const memoryTableSessions = new Map();
const memoryAvailability = new Map();
let memoryWaiterCalls = [];
let memoryFeedback = [];
let memoryReservations = [];
const memoryMembers = new Map();
const memoryGatewayOrders = new Map();
const staffSessions = new Map();
const timingSafeMatch = (left, right) => {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
};
const requireStaff = (req, res, next) => {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  const session = staffSessions.get(token);
  if (!token || !session || session.expires < Date.now()) {
    if (token) staffSessions.delete(token);
    return res
      .status(401)
      .json({ error: "Staff session expired. Please sign in again." });
  }
  req.staffRole = String(session.role).toLowerCase().trim();
  next();
};
const requireRoles =
  (...roles) =>
  (req, res, next) =>
    requireStaff(req, res, (error) => {
      if (error) return next(error);
      if (!roles.includes(req.staffRole))
        return res
          .status(403)
          .json({ error: "This staff role cannot access that section." });
      next();
    });
let Order;
let TableState;
let RestaurantTable;
let MenuAvailability;
let WaiterCall;
let Feedback;
let MenuItem;
let Reservation;
let Member;
let AppConfig;
let Shift;
let memoryShift = null;
try {
  const schema = new mongoose.Schema({
    orderNo: String,
    table: Number,
    sessionId: String,
    items: Array,
    subtotal: Number,
    discount: { type: Number, default: 0 },
    couponCode: String,
    gstRate: Number,
    tax: Number,
    total: Number,
    status: { type: String, default: "New" },
    priority: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    paid: { type: Boolean, default: false },
    counterPaymentRequested: { type: Boolean, default: false },
    customerPhone: String,
    paymentOrderId: String,
    paymentId: String,
    paymentMethod: String,
    paymentReference: String,
    paidAt: Date,
    cancelReason: String,
    cancelledAt: Date,
    refundStatus: { type: String, default: "None" },
    refundId: String,
    refundedAt: Date,
  });
  const tableSchema = new mongoose.Schema({
    table: { type: Number, unique: true },
    sessionId: String,
    openedAt: { type: Date, default: Date.now },
  });
  const restaurantTableSchema = new mongoose.Schema({
    table: {
      type: Number,
      unique: true,
      required: true,
      min: 1,
      max: 100,
    },
    name: {
      type: String,
      default: "",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  });
  const idSchema = new mongoose.Schema({
    id: { type: String, unique: true },
    available: { type: Boolean, default: true },
  });
  const activitySchema = new mongoose.Schema({
    table: Number,
    sessionId: String,
    status: { type: String, default: "New" },
    createdAt: { type: Date, default: Date.now },
  });
  const feedbackSchema = new mongoose.Schema({
    table: Number,
    sessionId: String,
    stars: Number,
    message: String,
    createdAt: { type: Date, default: Date.now },
  });
  const menuSchema = new mongoose.Schema({
    id: { type: String, unique: true },
    name: String,
    category: String,
    price: Number,
    veg: Boolean,
    description: String,
    image: String,
    popular: Boolean,
    spicy: Number,
    allergens: [String],
    addOns: Array,
    available: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
  });
  menuSchema.add({ stockCount: { type: Number, default: null } });
  const reservationSchema = new mongoose.Schema({
    name: String,
    phone: String,
    partySize: Number,
    date: String,
    time: String,
    note: String,
    status: { type: String, default: "Requested" },
    createdAt: { type: Date, default: Date.now },
  });
  const memberSchema = new mongoose.Schema({
    phone: { type: String, unique: true },
    points: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now },
  });
  const configSchema = new mongoose.Schema({
    key: { type: String, unique: true },
    value: mongoose.Schema.Types.Mixed,
  });
  const shiftSchema = new mongoose.Schema({
    status: { type: String, default: "Open" },
    openedAt: { type: Date, default: Date.now },
    closedAt: Date,
    openedBy: String,
    closedBy: String,
    summary: mongoose.Schema.Types.Mixed,
  });
  RestaurantTable = mongoose.model("RestaurantTable", restaurantTableSchema);
  TableState = mongoose.model("TableState", tableSchema);
  MenuAvailability = mongoose.model("MenuAvailability", idSchema);
  WaiterCall = mongoose.model("WaiterCall", activitySchema);
  Feedback = mongoose.model("Feedback", feedbackSchema);
  MenuItem = mongoose.model("MenuItem", menuSchema);
  Reservation = mongoose.model("Reservation", reservationSchema);
  Member = mongoose.model("Member", memberSchema);
  AppConfig = mongoose.model("AppConfig", configSchema);
  Shift = mongoose.model("Shift", shiftSchema);
} catch {}
const getOrders = async () =>
  Order && mongoose.connection.readyState === 1
    ? Order.find().sort({ createdAt: -1 })
    : memoryOrders;
const saveOrder = async (data) =>
  Order && mongoose.connection.readyState === 1
    ? new Order(data).save()
    : (memoryOrders.unshift({ ...data, _id: Date.now().toString() }),
      memoryOrders[0]);
const updateOrder = async (id, patch) =>
  Order && mongoose.connection.readyState === 1
    ? Order.findByIdAndUpdate(id, patch, { new: true })
    : ((memoryOrders = memoryOrders.map((o) =>
        o._id === id ? { ...o, ...patch } : o,
      )),
      memoryOrders.find((o) => o._id === id));
const activeTableSession = async (table) => {
  if (TableState && mongoose.connection.readyState === 1) {
    let state = await TableState.findOne({ table });
    if (!state) {
      try {
        state = await TableState.create({
          table,
          sessionId: randomBytes(18).toString("hex"),
        });
      } catch {
        state = await TableState.findOne({ table });
      }
    }
    return state;
  }
  if (!memoryTableSessions.has(table))
    memoryTableSessions.set(table, randomBytes(18).toString("hex"));
  return { table, sessionId: memoryTableSessions.get(table) };
};
const rotateTableSession = async (table) => {
  const sessionId = randomBytes(18).toString("hex");
  if (TableState && mongoose.connection.readyState === 1) {
    return TableState.findOneAndUpdate(
      { table },
      { $set: { sessionId, openedAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }
  memoryTableSessions.set(table, sessionId);
  return { table, sessionId };
};
const getMenu = async (includeInactive = false) => {
  let base = menu;
  if (MenuItem && mongoose.connection.readyState === 1) {
    const saved = await MenuItem.find(
      includeInactive ? {} : { active: { $ne: false } },
    ).lean();
    if (saved.length) base = saved.map(({ _id, ...item }) => item);
  }
  const availability =
    MenuAvailability && mongoose.connection.readyState === 1
      ? await MenuAvailability.find().lean()
      : [];
  const state = new Map(availability.map((x) => [x.id, x.available]));
  return base
    .filter((item) => includeInactive || item.active !== false)
    .map((item) => ({
      ...item,
      available:
        item.available ??
        memoryAvailability.get(item.id) ??
        state.get(item.id) ??
        true,
      spicy: item.spicy ?? 0,
      allergens: item.allergens ?? [],
      active: item.active !== false,
    }));
};
const discountFor = (code, subtotal) => {
  const coupon =
    coupons[
      String(code || "")
        .trim()
        .toUpperCase()
    ];
  if (!coupon) return null;
  if (subtotal < coupon.min)
    return { error: `This code applies to orders of ₹${coupon.min} or more.` };
  const raw =
    coupon.type === "percent"
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;
  return {
    code: String(code).trim().toUpperCase(),
    discount: Math.min(raw, coupon.max, subtotal),
  };
};
const cleanAddOns = (raw) =>
  Array.isArray(raw)
    ? raw
        .slice(0, 12)
        .map((a) => ({
          name: String(a.name || "")
            .trim()
            .slice(0, 40),
          price: Math.max(0, Math.min(5000, Number(a.price) || 0)),
        }))
        .filter((a) => a.name)
    : [];
const activeMatch = async (table, sessionId) => {
  const current = await activeTableSession(table);
  return current.sessionId === sessionId;
};
app.get("/api/menu", async (_, res) => res.json(await getMenu()));
app.get("/api/staff/menu", requireRoles("manager"), async (_, res) =>
  res.json(await getMenu(true)),
);
app.patch(
  "/api/menu/:id/availability",
  requireRoles("manager"),
  async (req, res) => {
    const item = menu.find((x) => x.id === req.params.id);
    if (!item || typeof req.body.available !== "boolean")
      return res
        .status(400)
        .json({ error: "Invalid dish or availability value." });
    memoryAvailability.set(item.id, req.body.available);
    item.available = req.body.available;
    if (MenuAvailability && mongoose.connection.readyState === 1)
      await MenuAvailability.findOneAndUpdate(
        { id: item.id },
        { $set: { available: req.body.available } },
        { upsert: true, new: true },
      );
    if (MenuItem && mongoose.connection.readyState === 1)
      await MenuItem.findOneAndUpdate(
        { id: item.id },
        { $set: { available: req.body.available } },
        { upsert: true },
      );
    res.json({ id: item.id, available: req.body.available });
  },
);
app.patch("/api/menu/:id/stock", requireRoles("manager"), async (req, res) => {
  const count =
    req.body.stockCount === null ? null : Number(req.body.stockCount);
  const item = menu.find((x) => x.id === req.params.id);
  if (!item || (count !== null && (!Number.isInteger(count) || count < 0)))
    return res
      .status(400)
      .json({
        error: "Enter a whole number of portions, or leave stock unlimited.",
      });
  item.stockCount = count;
  if (count === 0) item.available = false;
  else if (count === null || count > 0) item.available = true;
  memoryAvailability.set(item.id, item.available);
  if (MenuAvailability && mongoose.connection.readyState === 1)
    await MenuAvailability.findOneAndUpdate(
      { id: item.id },
      { $set: { available: item.available } },
      { upsert: true },
    );
  if (MenuItem && mongoose.connection.readyState === 1)
    await MenuItem.findOneAndUpdate(
      { id: item.id },
      { $set: { stockCount: count, available: item.available } },
      { upsert: true },
    );
  res.json({ id: item.id, stockCount: count, available: item.available });
});
app.post("/api/menu", requireRoles("manager"), async (req, res) => {
  const d = req.body;
  const stockCount =
    d.stockCount === undefined || d.stockCount === null || d.stockCount === ""
      ? null
      : Number(d.stockCount);
  if (
    !d.name ||
    !d.category ||
    !Number.isFinite(Number(d.price)) ||
    Number(d.price) <= 0 ||
    (stockCount !== null && (!Number.isInteger(stockCount) || stockCount < 0))
  )
    return res
      .status(400)
      .json({
        error:
          "Dish name, category, positive price and valid stock are required.",
      });
  const id = String(d.id || d.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if ((await getMenu(true)).some((x) => x.id === id))
    return res
      .status(409)
      .json({ error: "A dish with that name already exists." });
  const item = {
    id,
    name: String(d.name).slice(0, 80),
    category: String(d.category).slice(0, 30),
    price: Number(d.price),
    veg: !!d.veg,
    description: String(d.description || "").slice(0, 240),
    image: String(d.image || "").slice(0, 500),
    popular: !!d.popular,
    spicy: Math.max(0, Math.min(3, Number(d.spicy) || 0)),
    allergens: Array.isArray(d.allergens)
      ? d.allergens.map(String).slice(0, 12)
      : [],
    addOns: cleanAddOns(d.addOns),
    available: stockCount !== 0,
    active: true,
    stockCount,
  };
  menu.push(item);
  if (MenuItem && mongoose.connection.readyState === 1)
    await MenuItem.create(item);
  res.status(201).json(item);
});
app.patch("/api/menu/:id", requireRoles("manager"), async (req, res) => {
  const i = menu.findIndex((x) => x.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: "Dish not found." });
  const allowed = [
    "name",
    "category",
    "price",
    "veg",
    "description",
    "image",
    "popular",
    "spicy",
    "allergens",
    "active",
    "stockCount",
    "addOns",
  ];
  const updated = { ...menu[i] };
  for (const key of allowed)
    if (req.body[key] !== undefined) updated[key] = req.body[key];
  updated.price = Number(updated.price);
  if (
    !updated.name ||
    !updated.category ||
    !Number.isFinite(updated.price) ||
    updated.price <= 0 ||
    (updated.stockCount !== null &&
      updated.stockCount !== undefined &&
      (!Number.isInteger(Number(updated.stockCount)) ||
        Number(updated.stockCount) < 0))
  )
    return res
      .status(400)
      .json({
        error:
          "Dish name, category, positive price and valid stock are required.",
      });
  if (req.body.stockCount !== undefined) {
    updated.available =
      updated.stockCount === null || Number(updated.stockCount) > 0;
    memoryAvailability.set(updated.id, updated.available);
  }
  updated.spicy = Math.max(0, Math.min(3, Number(updated.spicy) || 0));
  updated.allergens = Array.isArray(updated.allergens)
    ? updated.allergens.map(String).slice(0, 12)
    : [];
  if (req.body.addOns !== undefined)
    updated.addOns = cleanAddOns(req.body.addOns);
  menu[i] = updated;
  if (MenuItem && mongoose.connection.readyState === 1)
    await MenuItem.findOneAndUpdate(
      { id: updated.id },
      { $set: updated },
      { upsert: true, new: true },
    );
  res.json(updated);
});
app.post("/api/coupons/validate", (req, res) => {
  const result = discountFor(req.body.code, Number(req.body.subtotal));
  if (!result)
    return res.status(400).json({ error: "That coupon code is not valid." });
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});
app.get("/api/health", (_, res) =>
  res.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? "connected" : "memory",
  }),
);
app.get("/api/tables/:table/session", async (req, res) => {
  const table = Number(req.params.table);
  if (!Number.isInteger(table) || table < 1 || table > 100)
    return res.status(400).json({ error: "Invalid table number." });
  res.json(await activeTableSession(table));
});
app.get("/api/tables/:table/orders", async (req, res) => {
  const table = Number(req.params.table),
    { sessionId } = req.query;
  if (
    !Number.isInteger(table) ||
    table < 1 ||
    table > 100 ||
    typeof sessionId !== "string" ||
    !/^\w{20,80}$/.test(sessionId)
  )
    return res.status(400).json({ error: "Invalid table session." });
  const orders =
    Order && mongoose.connection.readyState === 1
      ? await Order.find({ table, sessionId }).sort({ createdAt: 1 })
      : memoryOrders.filter(
          (o) => o.table === table && o.sessionId === sessionId,
        );
  res.json(orders);
});
app.get(
  "/api/tables/overview",
  requireRoles("manager", "billing"),
  async (_, res) => {
    try {
      let tables = [];

      if (RestaurantTable && mongoose.connection.readyState === 1) {
        tables = await RestaurantTable.find().sort({ table: 1 }).lean();
      } else {
        tables = Array.from({ length: 20 }, (_, i) => ({
          table: i + 1,
          name: `Table ${String(i + 1).padStart(2, "0")}`,
        }));
      }

      const result = [];

      for (const tableData of tables) {
        const table = tableData.table;
        const session = await activeTableSession(table);

        const rows =
          Order && mongoose.connection.readyState === 1
            ? await Order.find({
                table,
                sessionId: session.sessionId,
              })
            : memoryOrders.filter(
                (o) => o.table === table && o.sessionId === session.sessionId,
              );

        const active = rows.filter((o) => o.status !== "Cancelled");

        result.push({
          table,
          name: tableData.name || `Table ${table}`,
          status: active.length ? "Busy" : "Available",
          orders: active.length,
          unpaid: active
            .filter((o) => !o.paid)
            .reduce((n, o) => n + Number(o.total || 0), 0),
          latestStatus: active.at(-1)?.status || "",
        });
      }

      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Unable to load tables." });
    }
  },
);

app.post("/api/tables", requireRoles("manager"), async (req, res) => {
  try {
    const table = Number(req.body.table);
    const name = String(req.body.name || "")
      .trim()
      .slice(0, 40);

    if (!Number.isInteger(table) || table < 1 || table > 100) {
      return res.status(400).json({
        error: "Table number must be between 1 and 100.",
      });
    }

    if (RestaurantTable && mongoose.connection.readyState === 1) {
      const existing = await RestaurantTable.findOne({ table });

      if (existing) {
        return res.status(409).json({
          error: "This table number already exists.",
        });
      }

      const saved = await RestaurantTable.create({
        table,
        name: name || `Table ${String(table).padStart(2, "0")}`,
      });

      await activeTableSession(table);

      return res.status(201).json(saved);
    }

    return res.status(503).json({
      error: "MongoDB connection is required to manage tables.",
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to add table." });
  }
});

app.delete("/api/tables/:table", requireRoles("manager"), async (req, res) => {
  try {
    const table = Number(req.params.table);

    if (!Number.isInteger(table) || table < 1 || table > 100) {
      return res.status(400).json({
        error: "Invalid table number.",
      });
    }

    if (RestaurantTable && mongoose.connection.readyState === 1) {
      const deleted = await RestaurantTable.findOneAndDelete({ table });

      if (!deleted) {
        return res.status(404).json({
          error: "Table not found.",
        });
      }

      return res.json({
        success: true,
        message: `Table ${table} deleted.`,
      });
    }

    res.status(503).json({
      error: "MongoDB connection is required.",
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to delete table." });
  }
});
app.post(
  "/api/tables/:table/reset",
  requireRoles("manager"),
  async (req, res) => {
    const table = Number(req.params.table);
    if (!Number.isInteger(table) || table < 1 || table > 100)
      return res.status(400).json({ error: "Invalid table number." });
    const state = await rotateTableSession(table);
    res.json({
      table: state.table,
      sessionId: state.sessionId,
      openedAt: state.openedAt,
    });
  },
);
app.post("/api/waiter-calls", async (req, res) => {
  const table = Number(req.body.table),
    { sessionId } = req.body;
  if (
    !Number.isInteger(table) ||
    table < 1 ||
    table > 100 ||
    !(await activeMatch(table, sessionId))
  )
    return res
      .status(409)
      .json({
        error: "This table session has ended. Please rescan the table QR.",
      });
  const call = { table, sessionId, status: "New", createdAt: new Date() };
  if (WaiterCall && mongoose.connection.readyState === 1) {
    const saved = await WaiterCall.create(call);
    return res.status(201).json(saved);
  }
  memoryWaiterCalls.unshift({ ...call, _id: Date.now().toString() });
  res.status(201).json(memoryWaiterCalls[0]);
});
app.get(
  "/api/waiter-calls",
  requireRoles("manager", "kitchen", "billing", "waiter"),
  async (_, res) =>
    res.json(
      WaiterCall && mongoose.connection.readyState === 1
        ? await WaiterCall.find({ status: "New" }).sort({ createdAt: -1 })
        : memoryWaiterCalls.filter((x) => x.status === "New"),
    ),
);
app.patch(
  "/api/waiter-calls/:id",
  requireRoles("manager", "kitchen", "billing", "waiter"),
  async (req, res) => {
    if (req.body.status !== "Attended")
      return res.status(400).json({ error: "Invalid call status." });
    const call =
      WaiterCall && mongoose.connection.readyState === 1
        ? await WaiterCall.findByIdAndUpdate(
            req.params.id,
            { status: "Attended" },
            { new: true },
          )
        : ((memoryWaiterCalls = memoryWaiterCalls.map((x) =>
            x._id === req.params.id ? { ...x, status: "Attended" } : x,
          )),
          memoryWaiterCalls.find((x) => x._id === req.params.id));
    if (!call) return res.status(404).json({ error: "Call not found." });
    res.json(call);
  },
);
app.post("/api/feedback", async (req, res) => {
  const table = Number(req.body.table),
    { sessionId } = req.body,
    stars = Number(req.body.stars),
    message = String(req.body.message || "").slice(0, 500);
  if (
    !Number.isInteger(table) ||
    table < 1 ||
    table > 100 ||
    !Number.isInteger(stars) ||
    stars < 1 ||
    stars > 5 ||
    !(await activeMatch(table, sessionId))
  )
    return res
      .status(400)
      .json({ error: "Please choose a rating for this active table visit." });
  const item = { table, sessionId, stars, message, createdAt: new Date() };
  if (Feedback && mongoose.connection.readyState === 1)
    return res.status(201).json(await Feedback.create(item));
  memoryFeedback.unshift({ ...item, _id: Date.now().toString() });
  res.status(201).json(memoryFeedback[0]);
});
app.post("/api/reservations", async (req, res) => {
  const { name, date, time } = req.body;
  const phone = String(req.body.phone || "")
    .replace(/\D/g, "")
    .slice(-15);
  const partySize = Number(req.body.partySize);
  if (
    !name ||
    phone.length < 10 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^\d{2}:\d{2}$/.test(time) ||
    !Number.isInteger(partySize) ||
    partySize < 1 ||
    partySize > 20
  )
    return res
      .status(400)
      .json({
        error: "Enter your name, valid phone, date, time and party size.",
      });
  const entry = {
    name: String(name).slice(0, 80),
    phone,
    date,
    time,
    partySize,
    note: String(req.body.note || "").slice(0, 300),
    status: "Requested",
    createdAt: new Date(),
  };
  if (Reservation && mongoose.connection.readyState === 1)
    return res.status(201).json(await Reservation.create(entry));
  memoryReservations.unshift({ ...entry, _id: Date.now().toString() });
  res.status(201).json(memoryReservations[0]);
});
app.get(
  "/api/reservations",
  requireRoles("manager", "billing"),
  async (_, res) =>
    res.json(
      Reservation && mongoose.connection.readyState === 1
        ? await Reservation.find({
            status: { $in: ["Requested", "Confirmed"] },
          }).sort({ date: 1, time: 1 })
        : memoryReservations.filter((x) =>
            ["Requested", "Confirmed"].includes(x.status),
          ),
    ),
);
app.patch(
  "/api/reservations/:id",
  requireRoles("manager", "billing"),
  async (req, res) => {
    if (
      !["Confirmed", "Declined", "Seated", "Cancelled"].includes(
        req.body.status,
      )
    )
      return res.status(400).json({ error: "Invalid reservation status." });
    const reservation =
      Reservation && mongoose.connection.readyState === 1
        ? await Reservation.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true },
          )
        : ((memoryReservations = memoryReservations.map((x) =>
            x._id === req.params.id ? { ...x, status: req.body.status } : x,
          )),
          memoryReservations.find((x) => x._id === req.params.id));
    if (!reservation)
      return res.status(404).json({ error: "Reservation not found." });
    res.json(reservation);
  },
);
const readBusinessSettings = async () => {
  if (AppConfig && mongoose.connection.readyState === 1) {
    const saved = await AppConfig.findOne({ key: "business" });
    if (saved)
      return {
        ...businessDefaults,
        ...saved.value,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
      };
  }
  return {
    ...businessDefaults,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
  };
};
app.get("/api/config", async (_, res) =>
  res.json(await readBusinessSettings()),
);
app.patch("/api/config", requireRoles("manager"), async (req, res) => {
  const next = { ...businessDefaults, ...req.body };
  next.restaurantName = String(next.restaurantName || "Gather & Grain").slice(
    0,
    80,
  );
  next.gstin = String(next.gstin || "")
    .toUpperCase()
    .slice(0, 15);
  next.gstRate = Math.max(0, Math.min(28, Number(next.gstRate) || 0));
  next.upiId = String(next.upiId || "")
    .trim()
    .slice(0, 100);
  if (next.upiId && !/^[\w.-]+@[\w.-]+$/.test(next.upiId))
    return res
      .status(400)
      .json({ error: "Enter a valid UPI ID, for example yourname@bank." });
  if (AppConfig && mongoose.connection.readyState === 1)
    await AppConfig.findOneAndUpdate(
      { key: "business" },
      { $set: { value: next } },
      { upsert: true, new: true },
    );
  Object.assign(businessDefaults, {
    restaurantName: next.restaurantName,
    gstin: next.gstin,
    gstRate: next.gstRate,
    upiId: next.upiId,
  });
  res.json(await readBusinessSettings());
});
app.get("/api/feedback", requireRoles("manager"), async (_, res) =>
  res.json(
    Feedback && mongoose.connection.readyState === 1
      ? await Feedback.find().sort({ createdAt: -1 })
      : memoryFeedback,
  ),
);
const currentShift = async () =>
  Shift && mongoose.connection.readyState === 1
    ? Shift.findOne({ status: "Open" }).sort({ openedAt: -1 })
    : memoryShift;
const shiftRows = async (start, end) => {
  const rows = await getOrders();
  return rows.filter((o) => {
    const d = new Date(o.paidAt || o.createdAt);
    return d >= new Date(start) && d <= new Date(end);
  });
};
const summarizeShift = (rows) => {
  const paid = rows.filter((o) => o.paid && o.status !== "Cancelled");
  const sum = (method) =>
    paid
      .filter((o) => (o.paymentMethod || "Cash") === method)
      .reduce((n, o) => n + Number(o.total || 0), 0);
  return {
    orderCount: paid.length,
    gross: paid.reduce((n, o) => n + Number(o.total || 0), 0),
    cash: sum("Cash"),
    upi: sum("UPI"),
    online: sum("Razorpay"),
    unpaid: rows
      .filter((o) => !o.paid && o.status !== "Cancelled")
      .reduce((n, o) => n + Number(o.total || 0), 0),
    cancelled: rows.filter((o) => o.status === "Cancelled").length,
  };
};
app.get(
  "/api/shifts/current",
  requireRoles("manager", "billing"),
  async (_, res) => {
    const shift = await currentShift();
    if (!shift) return res.json({ open: false });
    const rows = await shiftRows(shift.openedAt, new Date());
    res.json({
      open: true,
      ...(shift.toObject?.() || shift),
      preview: summarizeShift(rows),
    });
  },
);
app.post(
  "/api/shifts/open",
  requireRoles("manager", "billing"),
  async (req, res) => {
    if (await currentShift())
      return res.status(409).json({ error: "A shift is already open." });
    const value = {
      status: "Open",
      openedAt: new Date(),
      openedBy: req.staffRole,
    };
    const shift =
      Shift && mongoose.connection.readyState === 1
        ? await Shift.create(value)
        : (memoryShift = { _id: Date.now().toString(), ...value });
    res.status(201).json(shift);
  },
);
app.post(
  "/api/shifts/close",
  requireRoles("manager", "billing"),
  async (req, res) => {
    const shift = await currentShift();
    if (!shift)
      return res.status(409).json({ error: "Open a shift before closing it." });
    const closedAt = new Date(),
      summary = summarizeShift(await shiftRows(shift.openedAt, closedAt));
    const saved =
      Shift && mongoose.connection.readyState === 1
        ? await Shift.findByIdAndUpdate(
            shift._id,
            {
              $set: {
                status: "Closed",
                closedAt,
                closedBy: req.staffRole,
                summary,
              },
            },
            { new: true },
          )
        : (memoryShift = {
            ...shift,
            status: "Closed",
            closedAt,
            closedBy: req.staffRole,
            summary,
          });
    res.json(saved);
  },
);
app.get(
  "/api/orders",
  requireRoles("manager", "kitchen", "billing"),
  async (req, res) => {
    const all = await getOrders();
    res.json(
      req.staffRole === "kitchen"
        ? all.filter((o) => o.status !== "Served")
        : all,
    );
  },
);
app.post("/api/orders", async (req, res) => {
  const { table, items, sessionId, couponCode } = req.body;
  if (
    !Number.isInteger(Number(table)) ||
    Number(table) < 1 ||
    Number(table) > 100 ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 50
  )
    return res
      .status(400)
      .json({ error: "Choose a valid table and add at least one item." });
  const active = await activeTableSession(Number(table));
  if (!sessionId || sessionId !== active.sessionId)
    return res
      .status(409)
      .json({
        error:
          "This table session has ended. Please rescan the table QR to start a fresh order.",
      });
  const trustedItems = [];
  const availableMenu = await getMenu(),
    stockWanted = new Map();
  for (const line of items) {
    const dish = availableMenu.find((item) => item.id === line.id);
    const quantity = Number(line.quantity);
    if (!dish || !dish.available)
      return res
        .status(409)
        .json({
          error: `${dish?.name || "A selected dish"} is currently unavailable. Please update your order.`,
        });
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 30)
      return res
        .status(400)
        .json({ error: "One or more order items are invalid." });
    const wanted = (stockWanted.get(dish.id) || 0) + quantity;
    if (
      dish.stockCount !== null &&
      dish.stockCount !== undefined &&
      dish.stockCount < wanted
    )
      return res
        .status(409)
        .json({
          error: `Only ${dish.stockCount} portion(s) of ${dish.name} remain.`,
        });
    stockWanted.set(dish.id, wanted);
    const requested = Array.isArray(line.addOns) ? line.addOns : [];
    const addOns = requested
      .map((x) => (dish.addOns || []).find((a) => a.name === String(x.name)))
      .filter(Boolean)
      .map((a) => ({ name: a.name, price: Number(a.price) || 0 }));
    if (requested.length !== addOns.length)
      return res
        .status(400)
        .json({ error: `Invalid add-on selected for ${dish.name}.` });
    const spiceLevel = Math.max(
      0,
      Math.min(3, Number(line.spiceLevel ?? dish.spicy) || 0),
    );
    trustedItems.push({
      id: dish.id,
      name: dish.name,
      price: dish.price + addOns.reduce((n, a) => n + a.price, 0),
      basePrice: dish.price,
      quantity,
      addOns,
      spiceLevel,
      note: String(line.note || "").slice(0, 120),
    });
  }
  const customerPhone = String(req.body.customerPhone || "")
    .replace(/\D/g, "")
    .slice(-15);
  if (req.body.customerPhone && customerPhone.length < 10)
    return res
      .status(400)
      .json({
        error:
          "Enter a valid phone number for loyalty points, or leave it blank.",
      });
  const subtotal = trustedItems.reduce(
    (sum, x) => sum + x.price * x.quantity,
    0,
  );
  let promo = { discount: 0 };
  if (couponCode) {
    promo = discountFor(couponCode, subtotal);
    if (!promo)
      return res.status(400).json({ error: "That coupon code is not valid." });
    if (promo.error) return res.status(400).json({ error: promo.error });
  }
  const discount = promo.discount,
    settings = await readBusinessSettings(),
    tax = Math.round(((subtotal - discount) * settings.gstRate) / 100);
  const stockUpdates = [];
  for (const line of trustedItems) {
    const dish = menu.find((x) => x.id === line.id);
    if (!dish || dish.stockCount === null || dish.stockCount === undefined)
      continue;
    if (MenuItem && mongoose.connection.readyState === 1) {
      const result = await MenuItem.updateOne(
        { id: line.id, stockCount: { $gte: line.quantity } },
        { $inc: { stockCount: -line.quantity } },
      );
      if (!result.modifiedCount) {
        for (const u of stockUpdates) {
          await MenuItem.updateOne(
            { id: u.id },
            { $inc: { stockCount: u.quantity } },
          );
          const local = menu.find((x) => x.id === u.id);
          if (local) local.stockCount += u.quantity;
        }
        return res
          .status(409)
          .json({
            error: `Stock changed while ordering ${line.name}. Please try again.`,
          });
      }
    }
    dish.stockCount -= line.quantity;
    stockUpdates.push({ id: line.id, quantity: line.quantity });
  }
  for (const update of stockUpdates) {
    const dish = menu.find((x) => x.id === update.id);
    if (dish && dish.stockCount === 0) {
      dish.available = false;
      memoryAvailability.set(dish.id, false);
      if (MenuItem && mongoose.connection.readyState === 1)
        await MenuItem.updateOne(
          { id: dish.id },
          { $set: { available: false } },
        );
    }
  }
  const order = await saveOrder({
    orderNo: `GG-${Date.now().toString().slice(-5)}`,
    table: Number(table),
    sessionId,
    items: trustedItems,
    subtotal,
    discount,
    couponCode: promo.code || "",
    gstRate: settings.gstRate,
    tax,
    total: subtotal - discount + tax,
    status: "New",
    priority: false,
    paid: false,
    customerPhone,
  });
  res.status(201).json(order);
});
const awardLoyalty = async (phone, total) => {
  if (!phone) return 0;
  const points = Math.floor(Number(total) / 100);
  if (Member && mongoose.connection.readyState === 1) {
    const member = await Member.findOneAndUpdate(
      { phone },
      { $inc: { points }, $set: { updatedAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return member.points;
  }
  const current = (memoryMembers.get(phone) || 0) + points;
  memoryMembers.set(phone, current);
  return current;
};
app.get("/api/loyalty/:phone", async (req, res) => {
  const phone = String(req.params.phone).replace(/\D/g, "").slice(-15);
  if (phone.length < 10)
    return res.status(400).json({ error: "Enter a valid phone number." });
  const member =
    Member && mongoose.connection.readyState === 1
      ? await Member.findOne({ phone })
      : null;
  res.json({
    phone,
    points: member?.points ?? memoryMembers.get(phone) ?? 0,
    earnRate: "1 point per ₹100 paid",
  });
});
app.patch(
  "/api/orders/:id",
  requireRoles("manager", "kitchen", "billing"),
  async (req, res) => {
    const patch = {};
    if (req.body.status !== undefined) {
      if (
        !["manager", "kitchen"].includes(req.staffRole) ||
        !["New", "Preparing", "Ready", "Served"].includes(req.body.status)
      )
        return res
          .status(403)
          .json({ error: "This role cannot change kitchen status." });
      patch.status = req.body.status;
    }
    if (req.body.priority !== undefined) {
      if (
        !["manager", "kitchen"].includes(req.staffRole) ||
        typeof req.body.priority !== "boolean"
      )
        return res
          .status(403)
          .json({ error: "This role cannot change order priority." });
      patch.priority = req.body.priority;
    }
    if (req.body.paid !== undefined) {
      if (
        !["manager", "billing"].includes(req.staffRole) ||
        typeof req.body.paid !== "boolean"
      )
        return res
          .status(403)
          .json({ error: "This role cannot change payment status." });
      if (req.body.paid) {
        const method = String(req.body.paymentMethod || "Cash");
        if (!["Cash", "UPI", "Razorpay"].includes(method))
          return res
            .status(400)
            .json({ error: "Choose Cash, UPI, or Razorpay." });
        const reference = String(req.body.paymentReference || "")
          .trim()
          .slice(0, 80);
        if (method === "UPI" && !reference)
          return res
            .status(400)
            .json({
              error:
                "Enter the UPI transaction reference/UTR before marking paid.",
            });
        patch.paymentMethod = method;
        patch.paymentReference = reference;
        patch.paidAt = new Date();
      }
      patch.paid = req.body.paid;
    }
    let order;
    if (patch.paid === true && Order && mongoose.connection.readyState === 1) {
      order = await Order.findOneAndUpdate(
        { _id: req.params.id, paid: false },
        { $set: patch },
        { new: true },
      );
      if (order) await awardLoyalty(order.customerPhone, order.total);
    } else {
      const current = memoryOrders.find((o) => o._id === req.params.id);
      order = await updateOrder(req.params.id, patch);
      if (patch.paid === true && current && !current.paid)
        await awardLoyalty(current.customerPhone, current.total);
    }
    if (!order)
      return res
        .status(404)
        .json({ error: "Order not found or already paid." });
    res.json(order);
  },
);
app.post("/api/orders/:id/counter-payment-request", async (req, res) => {
  try {
    const current =
      Order && mongoose.connection.readyState === 1
        ? await Order.findById(req.params.id)
        : memoryOrders.find((o) => o._id === req.params.id);

    if (!current) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (current.paid) {
      return res.status(409).json({
        error: "This order is already paid.",
      });
    }

    const updated =
      Order && mongoose.connection.readyState === 1
        ? await Order.findByIdAndUpdate(
            req.params.id,
            { $set: { counterPaymentRequested: true } },
            { new: true },
          )
        : await updateOrder(req.params.id, {
            counterPaymentRequested: true,
          });

    return res.json(updated);
  } catch (error) {
    console.error("Counter payment request error:", error);
    return res.status(500).json({
      error: "Failed to request counter payment.",
    });
  }
});
app.post(
  "/api/orders/:id/cancel",
  requireRoles("manager", "billing"),
  async (req, res) => {
    const reason = String(req.body.reason || "")
      .trim()
      .slice(0, 240);
    if (reason.length < 3)
      return res
        .status(400)
        .json({ error: "Please enter a cancellation reason." });
    let order =
      Order && mongoose.connection.readyState === 1
        ? await Order.findById(req.params.id)
        : memoryOrders.find((o) => o._id === req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found." });
    if (order.status === "Cancelled")
      return res
        .status(409)
        .json({ error: "This order is already cancelled." });
    let refundStatus = order.paid ? "Pending" : "None",
      refundId = "";
    if (
      order.paid &&
      order.paymentMethod === "Razorpay" &&
      order.paymentId &&
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET
    ) {
      const reply = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(order.paymentId)}/refund`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: Math.round(Number(order.total) * 100),
            notes: { reason },
          }),
        },
      );
      const refund = await reply.json();
      if (reply.ok) {
        refundStatus = "Refunded";
        refundId = refund.id;
      }
    }
    const update = {
      status: "Cancelled",
      cancelReason: reason,
      cancelledAt: new Date(),
      refundStatus,
      refundId,
    };
    order = await updateOrder(req.params.id, update);
    if (Order && mongoose.connection.readyState === 1)
      order = await Order.findByIdAndUpdate(
        req.params.id,
        { $set: update },
        { new: true },
      );
    for (const line of order.items || []) {
      const item = menu.find((x) => x.id === line.id);
      if (item && item.stockCount !== null && item.stockCount !== undefined) {
        item.stockCount += Number(line.quantity);
        item.available = true;
        memoryAvailability.set(item.id, true);
        if (MenuItem && mongoose.connection.readyState === 1)
          await MenuItem.updateOne(
            { id: item.id },
            {
              $inc: { stockCount: Number(line.quantity) },
              $set: { available: true },
            },
          );
      }
    }
    res.json(order);
  },
);
app.patch(
  "/api/orders/:id/refund",
  requireRoles("manager", "billing"),
  async (req, res) => {
    const action = req.body.status;
    if (!["Refunded", "Not required"].includes(action))
      return res.status(400).json({ error: "Invalid refund status." });
    const current =
      Order && mongoose.connection.readyState === 1
        ? await Order.findById(req.params.id)
        : memoryOrders.find((o) => o._id === req.params.id);
    if (!current || current.status !== "Cancelled")
      return res.status(404).json({ error: "Cancelled order not found." });
    const updated = await updateOrder(req.params.id, {
      refundStatus: action,
      refundedAt: action === "Refunded" ? new Date() : undefined,
    });
    const saved =
      Order && mongoose.connection.readyState === 1
        ? await Order.findByIdAndUpdate(
            req.params.id,
            {
              $set: {
                refundStatus: action,
                refundedAt: action === "Refunded" ? new Date() : null,
              },
            },
            { new: true },
          )
        : updated;
    res.json(saved);
  },
);
app.get("/api/qr", async (req, res) => {
  try {
    const url = `${req.protocol}://${req.get("host")}/?table=${req.query.table || 1}`;
    res
      .type("png")
      .send(
        await QRCode.toBuffer(url, {
          width: 380,
          margin: 2,
          color: { dark: "#173c32", light: "#ffffff" },
        }),
      );
  } catch {
    res.status(400).json({ error: "Could not make QR" });
  }
});
app.post("/api/payments/create-order", async (req, res) => {
  const { table, sessionId } = req.body;
  if (
    !Number.isInteger(Number(table)) ||
    !(await activeMatch(Number(table), sessionId))
  )
    return res.status(409).json({ error: "This table session has ended." });
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)
    return res
      .status(503)
      .json({
        error:
          "Online payment is not configured yet. You can still pay by UPI QR or at the counter.",
      });
  const orders =
    Order && mongoose.connection.readyState === 1
      ? await Order.find({ table: Number(table), sessionId, paid: false })
      : memoryOrders.filter(
          (o) =>
            o.table === Number(table) && o.sessionId === sessionId && !o.paid,
        );
  const amount = orders.reduce((sum, o) => sum + Number(o.total), 0);
  if (!amount)
    return res
      .status(400)
      .json({ error: "There is no unpaid balance for this table." });
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `T${table}-${Date.now()}`.slice(0, 40),
      notes: { table: String(table), sessionId },
    }),
  });
  const gatewayOrder = await response.json();
  if (!response.ok)
    return res
      .status(502)
      .json({
        error:
          gatewayOrder.error?.description ||
          "Payment provider could not create the order.",
      });
  memoryGatewayOrders.set(gatewayOrder.id, {
    table: Number(table),
    sessionId,
    orderIds: orders.map((o) => String(o._id)),
  });
  if (Order && mongoose.connection.readyState === 1)
    await Order.updateMany(
      { _id: { $in: orders.map((o) => o._id) } },
      { $set: { paymentOrderId: gatewayOrder.id } },
    );
  else
    memoryOrders = memoryOrders.map((o) =>
      orders.some((x) => x._id === o._id)
        ? { ...o, paymentOrderId: gatewayOrder.id }
        : o,
    );
  res.json({
    id: gatewayOrder.id,
    amount: gatewayOrder.amount,
    currency: gatewayOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});
app.post("/api/payments/verify", async (req, res) => {
  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = req.body;
  if (!orderId || !paymentId || !signature || !process.env.RAZORPAY_KEY_SECRET)
    return res
      .status(400)
      .json({ error: "Payment verification details are incomplete." });
  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  if (!timingSafeMatch(expected, signature))
    return res.status(400).json({ error: "Payment signature is invalid." });
  let record = memoryGatewayOrders.get(orderId);
  if (!record && Order && mongoose.connection.readyState === 1) {
    const linked = await Order.findOne({ paymentOrderId: orderId });
    if (linked) record = { table: linked.table, sessionId: linked.sessionId };
  }
  if (!record)
    return res.status(404).json({ error: "Payment order not found." });
  let unpaid;
  if (Order && mongoose.connection.readyState === 1) {
    unpaid = await Order.find({
      table: record.table,
      sessionId: record.sessionId,
      paid: false,
    });
    await Order.updateMany(
      { table: record.table, sessionId: record.sessionId, paid: false },
      {
        $set: {
          paid: true,
          paymentOrderId: orderId,
          paymentId,
          paymentMethod: "Razorpay",
          paidAt: new Date(),
        },
      },
    );
  } else {
    unpaid = memoryOrders.filter(
      (o) =>
        o.table === record.table && o.sessionId === record.sessionId && !o.paid,
    );
    memoryOrders = memoryOrders.map((o) =>
      o.table === record.table && o.sessionId === record.sessionId && !o.paid
        ? {
            ...o,
            paid: true,
            paymentOrderId: orderId,
            paymentId,
            paymentMethod: "Razorpay",
            paidAt: new Date(),
          }
        : o,
    );
  }
  for (const o of unpaid) await awardLoyalty(o.customerPhone, o.total);
  res.json({ ok: true, paid: true });
});
app.post("/api/payments/webhook", async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET,
    signature = req.get("x-razorpay-signature");
  if (!secret || !signature || !req.rawBody)
    return res.status(400).send("Webhook is not configured.");
  const expected = createHmac("sha256", secret)
    .update(req.rawBody)
    .digest("hex");
  if (!timingSafeMatch(expected, signature))
    return res.status(400).send("Invalid signature.");
  const event = req.body;
  if (event.event === "order.paid") {
    const orderId = event.payload?.order?.entity?.id;
    const paymentId = event.payload?.payment?.entity?.id;
    const record = memoryGatewayOrders.get(orderId);
    if (record) {
      const unpaid = memoryOrders.filter(
        (o) => record.orderIds.includes(String(o._id)) && !o.paid,
      );
      memoryOrders = memoryOrders.map((o) =>
        record.orderIds.includes(String(o._id))
          ? {
              ...o,
              paid: true,
              paymentOrderId: orderId,
              paymentId,
              paymentMethod: "Razorpay",
              paidAt: new Date(),
            }
          : o,
      );
      for (const o of unpaid) await awardLoyalty(o.customerPhone, o.total);
    } else if (orderId && Order && mongoose.connection.readyState === 1) {
      const unpaid = await Order.find({ paymentOrderId: orderId, paid: false });
      await Order.updateMany(
        { paymentOrderId: orderId, paid: false },
        {
          $set: {
            paid: true,
            paymentId,
            paymentMethod: "Razorpay",
            paidAt: new Date(),
          },
        },
      );
      for (const o of unpaid) await awardLoyalty(o.customerPhone, o.total);
    }
  }
  res.json({ received: true });
});
app.get("/api/payment-qr", async (req, res) => {
  const settings = await readBusinessSettings();
  const amount = Number(req.query.amount || 0);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000)
    return res.status(400).json({ error: "Invalid payment amount." });
  const upi = settings.upiId || process.env.UPI_ID;
  if (!upi)
    return res
      .status(503)
      .json({ error: "Restaurant UPI ID is not configured." });
  const payload = `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(settings.restaurantName)}&am=${amount.toFixed(2)}&cu=INR`;
  res
    .type("png")
    .send(
      await QRCode.toBuffer(payload, {
        width: 380,
        margin: 2,
        color: { dark: "#173c32", light: "#ffffff" },
      }),
    );
});
app.post("/api/staff-login", (req, res) => {
  const role = String(req.body.role || "manager");
  if (!["kitchen", "billing", "manager", "waiter"].includes(role))
    return res.status(400).json({ error: "Choose a valid staff role." });
  const envPin = {
    kitchen: process.env.KITCHEN_PIN,
    billing: process.env.BILLING_PIN,
    manager: process.env.MANAGER_PIN || process.env.STAFF_PIN,
    waiter: process.env.WAITER_PIN,
  }[role];
  const expected =
    envPin || (process.env.NODE_ENV === "production" ? null : "2468");
  if (!expected)
    return res
      .status(503)
      .json({ error: `${role} PIN is not configured on the server.` });
  if (!timingSafeMatch(req.body.pin || "", expected))
    return res.status(401).json({ error: "Incorrect staff PIN." });
  const token = randomBytes(32).toString("hex");
  staffSessions.set(token, { expires: Date.now() + 8 * 60 * 60 * 1000, role });
  res.json({ ok: true, token, role });
});
app.post("/api/staff-logout", requireStaff, (req, res) => {
  staffSessions.delete(req.get("authorization")?.replace(/^Bearer\s+/i, ""));
  res.json({ ok: true });
});
const port = process.env.PORT || 4000;

try {
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);

    const saved = await MenuItem.find().lean();

    if (saved.length) {
      menu.splice(0, menu.length, ...saved.map(({ _id, ...item }) => item));
    } else {
      await MenuItem.insertMany(
        menu.map((item) => ({
          ...item,
          allergens: item.allergens || [],
          available: true,
          active: true,
        })),
      );
    }

    // Create default 20 tables if none exist
    const tableCount = await RestaurantTable.countDocuments();

    if (tableCount === 0) {
      await RestaurantTable.insertMany(
        Array.from({ length: 20 }, (_, i) => ({
          table: i + 1,
          name: `Table ${String(i + 1).padStart(2, "0")}`,
        })),
      );

      console.log("Default 20 tables created.");
    }

    const savedConfig = await AppConfig.findOne({ key: "business" });

    if (savedConfig) {
      Object.assign(businessDefaults, savedConfig.value);
    }
  }
} catch (e) {
  console.warn("MongoDB unavailable; using in-memory orders:", e.message);
}

const here = path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.resolve(here, "../dist")));
app.get(/^(?!\/api).*/, (_, res) =>
  res.sendFile(path.resolve(here, "../dist/index.html"), (err) => {
    if (err) res.status(404).send("Build the client with npm run build first.");
  }),
);
app.listen(port, () =>
  console.log(`Gather & Grain API on http://localhost:${port}`),
);
