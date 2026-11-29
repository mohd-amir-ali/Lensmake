/* Lensmake V5: deterministic commerce rules, independent of the interface. */
(function (root) {
  "use strict";
  var money = function (n) { return Math.round((Number(n) + Number.EPSILON) * 100) / 100; };
  function totals(items, tier, promo) {
    var subtotal = money(items.reduce(function (n, i) { return n + i.unitUsd * i.qty; }, 0));
    var memberSavings = money(subtotal * (tier.discountPct || 0) / 100);
    var promoSavings = promo ? money((subtotal - memberSavings) * 0.15) : 0;
    var total = money(subtotal - memberSavings - promoSavings);
    return { subtotal: subtotal, memberSavings: memberSavings, promoSavings: promoSavings,
      total: total, points: Math.round(total * (tier.pointsMultiplier || 1)) };
  }
  function validateRx(rx, contact, eyes) {
    var errors = [];
    (eyes || ["od", "os"]).forEach(function (eye) {
      var label = eye === "od" ? "Right eye" : "Left eye";
      var s = String(rx[eye + "Sph"] == null ? "" : rx[eye + "Sph"]).trim();
      if (!s || !isFinite(Number(s)) || Number(s) < -20 || Number(s) > 20 || Math.abs(Number(s) * 4 - Math.round(Number(s) * 4)) > 0.001) errors.push(label + " sphere must be between -20 and +20 in 0.25 steps.");
      if (!contact) {
        var c = String(rx[eye + "Cyl"] == null ? "" : rx[eye + "Cyl"]).trim();
        var a = String(rx[eye + "Axis"] == null ? "" : rx[eye + "Axis"]).trim();
        if (!c || !isFinite(Number(c)) || Math.abs(Number(c)) > 6 || Math.abs(Number(c) * 4 - Math.round(Number(c) * 4)) > 0.001) errors.push(label + " cylinder must be between -6 and +6 in 0.25 steps.");
        if (Number(c) !== 0 && (!a || !isFinite(Number(a)) || Number(a) < 1 || Number(a) > 180 || Number(a) % 1)) errors.push(label + " axis must be a whole number from 1 to 180.");
      }
    });
    if (!contact && (!String(rx.pd || "").trim() || !isFinite(Number(rx.pd)) || Number(rx.pd) < 40 || Number(rx.pd) > 80)) errors.push("Enter total PD between 40 and 80 mm.");
    return errors;
  }
  function canCancel(order, now) {
    var age = Number(now == null ? Date.now() : now) - Date.parse(order.createdAt);
    return order.status !== "cancelled" && order.stage <= 2 && isFinite(age) && age >= 0 && age < 3600000;
  }
  function createOrder(items, tier, promo, checkout, currency, now, id) {
    if (!items.length) throw new Error("Your bag is empty.");
    if (items.some(function (i) { return !isFinite(i.unitUsd) || i.unitUsd < 0 || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 99; })) throw new Error("Check the quantities in your bag.");
    var t = totals(items, tier, promo);
    return { orderId: id, createdAt: new Date(now).toISOString(), placedDate: new Date(now).toISOString().slice(0, 10),
      status: "placed", stage: 1, demo: true, items: JSON.parse(JSON.stringify(items)),
      checkout: JSON.parse(JSON.stringify(checkout)), customer: checkout.name, pricing: t,
      currency: JSON.parse(JSON.stringify(currency)), totalUsd: t.total, pointsEarned: t.points,
      itemName: items.map(function (i) { return i.name; }).join(", "), variant: items[0].colorName,
      rxSummary: items[0].rxSummary, estDelivery: "5-10 business days (demo)",
      stages: ["Order saved", "Prescription review", "Lens preparation", "Quality review", "Dispatch"].map(function (title, i) {
        return { num: i + 1, title: title, time: i === 0 ? "Saved on this device" : "Demo stage",
          detail: i === 0 ? "No payment taken. Cancel within one hour." : "Use Preview next stage to explore this demonstration." };
      }) };
  }
  function validateAddress(c) {
    var errors = [];
    ["name", "email", "phone", "address", "city", "region", "postal", "country"].forEach(function (k) {
      if (!String(c[k] || "").trim()) errors.push("Enter " + k + ".");
    });
    if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) errors.push("Enter a valid email.");
    if (c.phone && !/^[+\d ()-]{7,24}$/.test(c.phone)) errors.push("Enter a valid phone number.");
    return errors;
  }
  root.LensmakeCommerce = { money: money, totals: totals, validateRx: validateRx, canCancel: canCancel, createOrder: createOrder, validateAddress: validateAddress };
})(typeof window !== "undefined" ? window : globalThis);
