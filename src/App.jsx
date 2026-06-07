import { useState, useEffect } from "react";

const services = [
  { id: 1, label: "1 Mark", price: "$10", amount: 10 },
  { id: 2, label: "2 Marks", price: "$15", amount: 15 },
  { id: 3, label: "3 Marks", price: "$25", amount: 25 },
  { id: 4, label: "4 Marks", price: "$50", amount: 50 },
];

const ADMIN_PASSWORD = "123456";

export default function MerksMarks() {
  const [view, setView] = useState("customer");
  const [step, setStep] = useState("name");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("");
  const [notes, setNotes] = useState("");
  const [orders, setOrders] = useState([]);
  const [adminInput, setAdminInput] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminError, setAdminError] = useState(false);
  const [newOrderId, setNewOrderId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("merks_orders");
    if (saved) setOrders(JSON.parse(saved));
  }, []);

  const saveOrders = (updated) => {
    setOrders(updated);
    localStorage.setItem("merks_orders", JSON.stringify(updated));
  };

  const chosenService = services.find((s) => s.id === Number(selectedService));
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const completedOrders = orders.filter((o) => o.status === "completed");
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.amount, 0);
  const myOrder = orders.find((o) => o.id === newOrderId);
  const myPosition = myOrder ? pendingOrders.findIndex((o) => o.id === newOrderId) + 1 : null;
  const estimatedWait = (pos) => pos > 0 ? `~${pos * 5} min wait` : null;

  const filteredOrders = [...orders].reverse().filter((o) =>
    o.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitOrder = () => {
    if (!selectedPayment) return;
    const now = new Date();
    const order = {
      id: Date.now(),
      name,
      phone: phone.trim(),
      service: chosenService.label,
      price: chosenService.price,
      amount: chosenService.amount,
      payment: selectedPayment,
      notes: notes.trim(),
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "pending",
    };
    const updated = [...orders, order];
    saveOrders(updated);
    setNewOrderId(order.id);
    setStep("thanks");
  };

  const handleReset = () => {
    setStep("name");
    setName("");
    setPhone("");
    setSelectedService("");
    setSelectedPayment("");
    setNotes("");
    setNewOrderId(null);
  };

  const toggleStatus = (id) => {
    const updated = orders.map((o) =>
      o.id === id ? { ...o, status: o.status === "pending" ? "completed" : "pending" } : o
    );
    saveOrders(updated);
  };

  const deleteOrder = (id) => {
    const updated = orders.filter((o) => o.id !== id);
    saveOrders(updated);
  };

  const clearCompleted = () => {
    const updated = orders.filter((o) => o.status !== "completed");
    saveOrders(updated);
  };

  const handleAdminLogin = () => {
    if (adminInput === ADMIN_PASSWORD) {
      setAdminUnlocked(true);
      setAdminError(false);
    } else {
      setAdminError(true);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.gridOverlay} />

      {/* NAV */}
      <div style={styles.nav}>
        <button style={{ ...styles.navBtn, ...(view === "customer" ? styles.navBtnActive : {}) }} onClick={() => setView("customer")}>Order</button>
        <button style={{ ...styles.navBtn, ...(view === "queue" ? styles.navBtnActive : {}) }} onClick={() => setView("queue")}>
          Queue {pendingOrders.length > 0 && <span style={styles.badge}>{pendingOrders.length}</span>}
        </button>
        <button style={{ ...styles.navBtn, ...(view === "admin" ? styles.navBtnActive : {}) }} onClick={() => setView("admin")}>Admin</button>
      </div>

      {/* CUSTOMER VIEW */}
      {view === "customer" && (
        <div style={styles.card}>
          <div style={styles.logoWrap}>
            <span style={styles.logoM}>M</span>
            <span style={styles.logo3}>3</span>
            <span style={styles.logoR}>R</span>
            <span style={styles.logoKS}>KS</span>
          </div>
          <div style={styles.brandLine}>
            <span style={styles.brandDash}>-</span>
            <span style={styles.brandSub}>MARKS</span>
            <span style={styles.brandDash}>-</span>
          </div>

          {step === "name" && (
            <div style={styles.section}>
              <p style={styles.question}>Awaiting your orders, Commander!</p>
              <input style={styles.input} type="text" placeholder="Enter your callsign..." value={name} onChange={(e) => setName(e.target.value)} />
              <input style={styles.input} type="tel" placeholder="Enter your comms frequency..." value={phone} onChange={(e) => { const val = e.target.value.replace(/\D/g, "").slice(0, 10); setPhone(val); }} maxLength={10} />
              <p style={styles.phoneHint}>We'll radio you when your service is ready!</p>
              {phone.length > 0 && phone.length < 10 && <p style={styles.errorMsg}>{10 - phone.length} digit{10 - phone.length !== 1 ? "s" : ""} remaining</p>}
              <button style={{ ...styles.btn, ...(name.trim() && phone.length === 10 ? styles.btnActive : styles.btnDisabled) }} onClick={() => { if (name.trim() && phone.length === 10) setStep("service"); }} disabled={!name.trim() || phone.length !== 10}>DEPLOY</button>
            </div>
          )}

          {step === "service" && (
            <div style={styles.section}>
              <p style={styles.welcome}>Hey, {name}!</p>
              <p style={styles.question}>What service would you like?</p>
              <div style={styles.selectWrap}>
                <select style={styles.select} value={selectedService} onChange={(e) => setSelectedService(e.target.value)}>
                  <option value="">Select a Service</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.label} - {s.price}</option>
                  ))}
                </select>
                <span style={styles.selectArrow}>v</span>
              </div>
              <p style={styles.notesLabel}>Special instructions? (optional)</p>
              <textarea style={styles.textarea} placeholder="Add a note for your order..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
              <button style={{ ...styles.btn, ...(selectedService ? styles.btnActive : styles.btnDisabled) }} onClick={() => { if (selectedService) setStep("payment"); }} disabled={!selectedService}>CONTINUE</button>
              <button style={styles.backBtn} onClick={() => setStep("name")}>Back</button>
            </div>
          )}

          {step === "payment" && (
            <div style={styles.section}>
              <p style={styles.question}>How would you like to pay?</p>
              {chosenService && (
                <div style={styles.summaryBox}>
                  <span style={styles.summaryLabel}>{chosenService.label}</span>
                  <span style={styles.summaryPrice}>{chosenService.price}</span>
                </div>
              )}
              <div style={styles.paymentOptions}>
                {["Cash", "Credit / Debit"].map((method) => (
                  <button key={method} style={{ ...styles.payBtn, ...(selectedPayment === method ? styles.payBtnSelected : {}) }} onClick={() => setSelectedPayment(method)}>
                    {method === "Cash" ? "$ " : "CC "}{method}
                  </button>
                ))}
              </div>
              <button style={{ ...styles.btn, ...(selectedPayment ? styles.btnActive : styles.btnDisabled) }} onClick={handleSubmitOrder} disabled={!selectedPayment}>FIRE!</button>
              <button style={styles.backBtn} onClick={() => setStep("service")}>Back</button>
            </div>
          )}

          {step === "thanks" && (
            <div style={styles.section}>
              <div style={styles.checkCircle}>OK</div>
              <p style={styles.thanks}>Thanks for choosing</p>
              <p style={styles.thanksName}>M3RKS MARKS!</p>
              <p style={styles.phoneHint}>We'll radio you at {phone} when your service is ready!</p>
              {myPosition !== null && myPosition > 0 && (
                <div style={styles.queueBadge}>
                  <span style={styles.queueLabel}>Your queue position</span>
                  <span style={styles.queueNumber}>#{myPosition}</span>
                  <span style={styles.queueSub}>{estimatedWait(myPosition)}</span>
                  <span style={styles.queueSub}>Check the Queue tab to track your spot!</span>
                </div>
              )}
              <div style={styles.receiptBox}>
                <div style={styles.receiptRow}><span style={styles.receiptKey}>Name</span><span style={styles.receiptVal}>{name}</span></div>
                <div style={styles.receiptDivider} />
                <div style={styles.receiptRow}><span style={styles.receiptKey}>Phone</span><span style={styles.receiptVal}>{phone}</span></div>
                <div style={styles.receiptDivider} />
                <div style={styles.receiptRow}><span style={styles.receiptKey}>Service</span><span style={styles.receiptVal}>{chosenService?.label}</span></div>
                <div style={styles.receiptDivider} />
                <div style={styles.receiptRow}><span style={styles.receiptKey}>Payment</span><span style={styles.receiptVal}>{selectedPayment}</span></div>
                {notes.trim() && (<><div style={styles.receiptDivider} /><div style={styles.receiptRow}><span style={styles.receiptKey}>Notes</span><span style={{ ...styles.receiptVal, fontSize: "12px" }}>{notes}</span></div></>)}
                <div style={styles.receiptDivider} />
                <div style={styles.receiptRow}><span style={styles.receiptKey}>Total</span><span style={{ ...styles.receiptVal, ...styles.receiptTotal }}>{chosenService?.price}</span></div>
              </div>
              <button style={{ ...styles.btn, ...styles.btnActive }} onClick={handleReset}>NEW ORDER</button>
            </div>
          )}
        </div>
      )}

      {/* QUEUE VIEW - no phone numbers shown */}
      {view === "queue" && (
        <div style={{ ...styles.card, maxWidth: "500px" }}>
          <p style={styles.panelTitle}>LIVE QUEUE</p>
          <p style={styles.panelSub}>{pendingOrders.length} customer{pendingOrders.length !== 1 ? "s" : ""} waiting</p>
          {pendingOrders.length === 0 ? (
            <p style={styles.emptyMsg}>No pending orders right now!</p>
          ) : (
            <div style={styles.queueList}>
              {pendingOrders.map((order, index) => (
                <div key={order.id} style={styles.queueItem}>
                  <div style={styles.queuePos}>#{index + 1}</div>
                  <div style={styles.queueInfo}>
                    <span style={styles.queueName}>{order.name}</span>
                    <span style={styles.queueService}>{order.service} - {order.price}</span>
                    {order.notes && <span style={styles.queueNote}>Note: {order.notes}</span>}
                    <span style={styles.queueWait}>{estimatedWait(index + 1)}</span>
                  </div>
                  <div style={styles.pendingBadge}>PENDING</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ADMIN VIEW */}
      {view === "admin" && (
        <div style={{ ...styles.card, maxWidth: "620px" }}>
          {!adminUnlocked ? (
            <div style={styles.section}>
              <p style={styles.panelTitle}>ADMIN ACCESS</p>
              <p style={styles.question}>Enter password</p>
              <input style={styles.input} type="password" placeholder="Password..." value={adminInput} onChange={(e) => { setAdminInput(e.target.value); setAdminError(false); }} onKeyDown={(e) => { if (e.key === "Enter") handleAdminLogin(); }} />
              {adminError && <p style={styles.errorMsg}>Incorrect password!</p>}
              <button style={{ ...styles.btn, ...styles.btnActive }} onClick={handleAdminLogin}>UNLOCK</button>
            </div>
          ) : (
            <div style={{ width: "100%" }}>
              <div style={styles.adminHeader}>
                <p style={styles.panelTitle}>ORDER HISTORY</p>
                <button style={styles.logoutBtn} onClick={() => { setAdminUnlocked(false); setAdminInput(""); }}>Lock</button>
              </div>

              <div style={styles.statsRow}>
                <div style={styles.statBox}>
                  <span style={styles.statNum}>{orders.length}</span>
                  <span style={styles.statLabel}>Total Orders</span>
                </div>
                <div style={styles.statBox}>
                  <span style={styles.statNum}>{pendingOrders.length}</span>
                  <span style={styles.statLabel}>Pending</span>
                </div>
                <div style={styles.statBox}>
                  <span style={{ ...styles.statNum, color: "#00cc44" }}>${totalRevenue}</span>
                  <span style={styles.statLabel}>Revenue</span>
                </div>
              </div>

              <input style={{ ...styles.input, marginBottom: "16px" }} type="text" placeholder="Search by name..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />

              {completedOrders.length > 0 && (
                <button style={{ ...styles.btn, ...styles.clearBtn, marginBottom: "16px" }} onClick={clearCompleted}>
                  Clear All Completed ({completedOrders.length})
                </button>
              )}

              {filteredOrders.length === 0 ? (
                <p style={styles.emptyMsg}>{searchQuery ? "No results found!" : "No orders yet!"}</p>
              ) : (
                <div style={styles.orderList}>
                  {filteredOrders.map((order) => (
                    <div key={order.id} style={styles.orderCard}>
                      <div style={styles.orderTop}>
                        <span style={styles.orderName}>{order.name}</span>
                        <span style={{ ...styles.statusBadge, ...(order.status === "completed" ? styles.statusDone : styles.statusPending) }}>
                          {order.status.toUpperCase()}
                        </span>
                      </div>
                      <div style={styles.orderDetails}>
                        <span style={styles.orderDetail}>Service: {order.service}</span>
                        <span style={styles.orderDetail}>Pay: {order.payment}</span>
                        <span style={styles.orderDetail}>Total: {order.price}</span>
                        <span style={styles.orderDetail}>📞 {order.phone}</span>
                        <span style={styles.orderDetail}>Date: {order.date} {order.time}</span>
                        {order.notes && <span style={{ ...styles.orderDetail, color: "#aaa", width: "100%" }}>Note: {order.notes}</span>}
                      </div>
                      <div style={styles.orderActions}>
                        <button style={{ ...styles.actionBtn, ...(order.status === "completed" ? styles.actionPending : styles.actionComplete) }} onClick={() => toggleStatus(order.id)}>
                          {order.status === "completed" ? "Mark Pending" : "Mark Completed"}
                        </button>
                        <button style={styles.deleteBtn} onClick={() => deleteOrder(order.id)}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <p style={styles.footer}>M3RKS MARKS</p>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#0a0a0a", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", fontFamily: "'Courier New', Courier, monospace", position: "relative", overflow: "hidden", padding: "20px", paddingTop: "80px" },
  gridOverlay: { position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,200,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,200,0,0.04) 1px, transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" },
  nav: { position: "fixed", top: 0, left: 0, right: 0, display: "flex", justifyContent: "center", gap: "2px", background: "#0a0a0a", borderBottom: "1px solid #222", padding: "12px 0", zIndex: 100 },
  navBtn: { background: "transparent", border: "1px solid #333", color: "#555", padding: "8px 24px", fontSize: "11px", letterSpacing: "3px", cursor: "pointer", fontFamily: "'Courier New', Courier, monospace", transition: "all 0.2s", position: "relative" },
  navBtnActive: { border: "1px solid #ffc800", color: "#ffc800", background: "#1e1800" },
  badge: { background: "#ffc800", color: "#000", borderRadius: "50%", fontSize: "9px", fontWeight: "900", padding: "1px 5px", marginLeft: "6px", verticalAlign: "middle" },
  card: { background: "#111", border: "2px solid #ffc800", borderRadius: "4px", padding: "20px 36px 32px", width: "100%", maxWidth: "420px", boxShadow: "0 0 40px rgba(255,200,0,0.15)", position: "relative", zIndex: 1, marginBottom: "20px" },
  logoWrap: { display: "flex", justifyContent: "center", gap: "0px", marginBottom: "4px" },
  logoM: { fontSize: "42px", fontWeight: "900", color: "#ffc800", letterSpacing: "-3px" },
  logo3: { fontSize: "42px", fontWeight: "900", color: "#fff", letterSpacing: "-3px" },
  logoR: { fontSize: "42px", fontWeight: "900", color: "#ffc800", letterSpacing: "-3px" },
  logoKS: { fontSize: "42px", fontWeight: "900", color: "#fff", letterSpacing: "-3px" },
  brandLine: { display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "20px" },
  brandDash: { color: "#ffc800", fontSize: "12px" },
  brandSub: { color: "#888", fontSize: "13px", letterSpacing: "6px", fontWeight: "700" },
  section: { display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" },
  welcome: { color: "#aaa", fontSize: "13px", letterSpacing: "3px", textTransform: "uppercase", margin: 0 },
  question: { color: "#fff", fontSize: "18px", fontWeight: "700", textAlign: "center", margin: 0, letterSpacing: "1px" },
  phoneHint: { color: "#555", fontSize: "11px", letterSpacing: "1px", textAlign: "center", margin: 0 },
  notesLabel: { color: "#555", fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", margin: "0", alignSelf: "flex-start" },
  input: { width: "100%", padding: "14px 16px", background: "#1a1a1a", border: "1px solid #333", borderRadius: "2px", color: "#fff", fontSize: "14px", fontFamily: "'Courier New', Courier, monospace", outline: "none", letterSpacing: "1px", boxSizing: "border-box" },
  textarea: { width: "100%", padding: "14px 16px", background: "#1a1a1a", border: "1px solid #333", borderRadius: "2px", color: "#fff", fontSize: "13px", fontFamily: "'Courier New', Courier, monospace", outline: "none", letterSpacing: "1px", boxSizing: "border-box", resize: "none", lineHeight: "1.5" },
  selectWrap: { position: "relative", width: "100%" },
  select: { width: "100%", padding: "14px 16px", background: "#1a1a1a", border: "1px solid #333", borderRadius: "2px", color: "#fff", fontSize: "14px", fontFamily: "'Courier New', Courier, monospace", cursor: "pointer", appearance: "none", outline: "none", letterSpacing: "1px" },
  selectArrow: { position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", color: "#ffc800", pointerEvents: "none", fontSize: "16px" },
  btn: { width: "100%", padding: "14px", border: "none", borderRadius: "2px", fontSize: "13px", fontWeight: "700", letterSpacing: "3px", cursor: "pointer", fontFamily: "'Courier New', Courier, monospace", transition: "all 0.2s" },
  btnActive: { background: "#ffc800", color: "#000" },
  btnDisabled: { background: "#222", color: "#555", cursor: "not-allowed" },
  clearBtn: { background: "#1a1a1a", color: "#ff4444", border: "1px solid #ff4444", fontSize: "11px" },
  backBtn: { background: "transparent", border: "none", color: "#555", fontSize: "12px", cursor: "pointer", letterSpacing: "1px", fontFamily: "'Courier New', Courier, monospace", padding: "0" },
  summaryBox: { width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "2px", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  summaryLabel: { color: "#aaa", fontSize: "14px", letterSpacing: "1px" },
  summaryPrice: { color: "#ffc800", fontSize: "20px", fontWeight: "900" },
  paymentOptions: { display: "flex", gap: "12px", width: "100%" },
  payBtn: { flex: 1, padding: "14px 10px", background: "#1a1a1a", border: "1px solid #333", borderRadius: "2px", color: "#aaa", fontSize: "12px", fontFamily: "'Courier New', Courier, monospace", cursor: "pointer", letterSpacing: "1px", transition: "all 0.2s" },
  payBtnSelected: { border: "1px solid #ffc800", color: "#ffc800", background: "#1e1800" },
  checkCircle: { width: "64px", height: "64px", borderRadius: "50%", border: "2px solid #ffc800", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", color: "#ffc800", fontWeight: "900", letterSpacing: "1px" },
  thanks: { color: "#aaa", fontSize: "13px", letterSpacing: "3px", textTransform: "uppercase", margin: 0 },
  thanksName: { color: "#ffc800", fontSize: "24px", fontWeight: "900", margin: 0, letterSpacing: "2px" },
  queueBadge: { width: "100%", background: "#1a1800", border: "1px solid #ffc800", borderRadius: "2px", padding: "14px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" },
  queueLabel: { color: "#888", fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase" },
  queueNumber: { color: "#ffc800", fontSize: "36px", fontWeight: "900" },
  queueSub: { color: "#555", fontSize: "11px", letterSpacing: "1px" },
  receiptBox: { width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "2px", padding: "16px" },
  receiptRow: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "4px 0" },
  receiptKey: { color: "#555", fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase" },
  receiptVal: { color: "#ccc", fontSize: "14px", letterSpacing: "1px", textAlign: "right", maxWidth: "60%" },
  receiptTotal: { color: "#ffc800", fontWeight: "900", fontSize: "18px" },
  receiptDivider: { height: "1px", background: "#222", margin: "8px 0" },
  panelTitle: { color: "#ffc800", fontSize: "18px", fontWeight: "900", letterSpacing: "4px", margin: "0 0 4px 0", textAlign: "center" },
  panelSub: { color: "#555", fontSize: "11px", letterSpacing: "2px", textAlign: "center", marginBottom: "24px" },
  emptyMsg: { color: "#444", fontSize: "13px", textAlign: "center", letterSpacing: "1px", padding: "20px 0" },
  queueList: { display: "flex", flexDirection: "column", gap: "10px" },
  queueItem: { display: "flex", alignItems: "center", gap: "14px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "2px", padding: "14px" },
  queuePos: { color: "#ffc800", fontSize: "22px", fontWeight: "900", minWidth: "36px" },
  queueInfo: { display: "flex", flexDirection: "column", gap: "4px", flex: 1 },
  queueName: { color: "#fff", fontSize: "14px", fontWeight: "700", letterSpacing: "1px" },
  queueService: { color: "#555", fontSize: "12px", letterSpacing: "1px" },
  queueNote: { color: "#888", fontSize: "11px", fontStyle: "italic" },
  queueWait: { color: "#ffc800", fontSize: "11px", letterSpacing: "1px" },
  pendingBadge: { background: "#1a1200", border: "1px solid #ffc800", color: "#ffc800", fontSize: "10px", padding: "4px 8px", letterSpacing: "2px" },
  adminHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" },
  logoutBtn: { background: "transparent", border: "1px solid #333", color: "#555", fontSize: "11px", padding: "6px 12px", cursor: "pointer", fontFamily: "'Courier New', Courier, monospace", letterSpacing: "1px" },
  statsRow: { display: "flex", gap: "10px", marginBottom: "16px" },
  statBox: { flex: 1, background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "2px", padding: "12px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" },
  statNum: { color: "#ffc800", fontSize: "22px", fontWeight: "900" },
  statLabel: { color: "#555", fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase" },
  orderList: { display: "flex", flexDirection: "column", gap: "12px", maxHeight: "500px", overflowY: "auto" },
  orderCard: { background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: "2px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px" },
  orderTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  orderName: { color: "#fff", fontSize: "15px", fontWeight: "700", letterSpacing: "1px" },
  statusBadge: { fontSize: "10px", padding: "4px 10px", letterSpacing: "2px", fontWeight: "700" },
  statusPending: { background: "#1a1200", border: "1px solid #ffc800", color: "#ffc800" },
  statusDone: { background: "#0a1a0a", border: "1px solid #00cc44", color: "#00cc44" },
  orderDetails: { display: "flex", flexWrap: "wrap", gap: "8px" },
  orderDetail: { color: "#555", fontSize: "12px", letterSpacing: "1px", background: "#111", padding: "4px 8px", borderRadius: "2px" },
  orderActions: { display: "flex", gap: "8px" },
  actionBtn: { flex: 1, padding: "8px", border: "none", borderRadius: "2px", fontSize: "11px", fontWeight: "700", letterSpacing: "2px", cursor: "pointer", fontFamily: "'Courier New', Courier, monospace" },
  actionComplete: { background: "#00cc44", color: "#000" },
  actionPending: { background: "#333", color: "#aaa" },
  deleteBtn: { padding: "8px 14px", background: "transparent", border: "1px solid #333", color: "#555", fontSize: "11px", cursor: "pointer", fontFamily: "'Courier New', Courier, monospace", letterSpacing: "1px", borderRadius: "2px" },
  errorMsg: { color: "#ff4444", fontSize: "12px", letterSpacing: "2px", margin: 0 },
  footer: { color: "#333", fontSize: "11px", letterSpacing: "3px", marginTop: "10px", position: "relative", zIndex: 1 },
};
