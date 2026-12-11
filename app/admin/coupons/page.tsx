
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const emptyCoupon = {
  code: "",
  coupon_type: "promotion",
  discount_type: "percentage",
  discount_value: 10,
  min_order_amount: 0,
  usage_limit: "",
};

export default function AdminCoupons() {
  const supabase = createClient();

  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newCoupon, setNewCoupon] = useState(emptyCoupon);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchCoupons();
  }, []);

  async function fetchCoupons() {
    setLoading(true);

    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert("Nem sikerült betölteni a kuponokat: " + error.message);
    } else {
      setCoupons(data || []);
    }

    setLoading(false);
  }

  function resetForm() {
    setNewCoupon(emptyCoupon);
    setEditingId(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();

    if (saving) return;

    const code = newCoupon.code.trim().toUpperCase();
    const value = Number(newCoupon.discount_value);
    const minimum = Number(newCoupon.min_order_amount);

    const limit =
      newCoupon.usage_limit === ""
        ? null
        : Number(newCoupon.usage_limit);

    if (!code) {
      alert("Adj meg egy kuponkódot!");
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      alert("A kedvezménynek nagyobbnak kell lennie nullánál!");
      return;
    }

    if (newCoupon.discount_type === "percentage" && value > 100) {
      alert("A százalékos kedvezmény maximum 100% lehet!");
      return;
    }

    if (!Number.isFinite(minimum) || minimum < 0) {
      alert("Érvénytelen minimum rendelési összeg!");
      return;
    }

    if (
      limit !== null &&
      (!Number.isInteger(limit) || limit < 1)
    ) {
      alert("A felhasználási limit legalább 1 legyen!");
      return;
    }

    setSaving(true);

    const payload = {
      code,
      coupon_type: newCoupon.coupon_type,
      discount_type: newCoupon.discount_type,
      discount_value: value,
      min_order_amount: minimum,
      usage_limit: limit,
    };

    try {
      let error;

      if (editingId !== null) {
        const result = await supabase
          .from("coupons")
          .update(payload)
          .eq("id", editingId);

        error = result.error;
      } else {
        const result = await supabase
          .from("coupons")
          .insert([
            {
              ...payload,
              usage_count: 0,
              is_active: true,
              is_used: false,
            },
          ]);

        error = result.error;
      }

      if (error) {
        alert(
          error.code === "23505"
            ? "Ez a kuponkód már létezik!"
            : "Hiba történt: " + error.message
        );
      } else {
        alert(
          editingId !== null
            ? "Kupon sikeresen módosítva!"
            : "Kupon sikeresen létrehozva!"
        );

        resetForm();
        await fetchCoupons();
      }
    } finally {
      setSaving(false);
    }
  }

  function editCoupon(coupon: any) {
    setEditingId(coupon.id);

    setNewCoupon({
      code: coupon.code,
      coupon_type: coupon.coupon_type || "promotion",
      discount_type: coupon.discount_type || "percentage",
      discount_value: coupon.discount_value,
      min_order_amount: coupon.min_order_amount || 0,
      usage_limit:
        coupon.usage_limit === null ||
        coupon.usage_limit === undefined
          ? ""
          : String(coupon.usage_limit),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function toggleActive(coupon: any) {
    const nextActive = coupon.is_active === false;

    const { error } = await supabase
      .from("coupons")
      .update({ is_active: nextActive })
      .eq("id", coupon.id);

    if (error) {
      alert("Hiba: " + error.message);
      return;
    }

    await fetchCoupons();
  }

  async function deleteCoupon(id: number) {
    if (!confirm("Biztosan törlöd ezt a kupont?")) return;

    const { error } = await supabase
      .from("coupons")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Nem sikerült törölni: " + error.message);
      return;
    }

    await fetchCoupons();
  }

  function formatPrice(price: number) {
    return (
      new Intl.NumberFormat("hu-HU").format(Number(price) || 0) +
      " Ft"
    );
  }

  function formatDate(date: string) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("hu-HU", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  }

  function getStatus(coupon: any) {
    if (coupon.is_active === false) return "inactive";

    if (
      coupon.usage_limit !== null &&
      coupon.usage_limit !== undefined &&
      Number(coupon.usage_count || 0) >= Number(coupon.usage_limit)
    ) {
      return "exhausted";
    }

    return "active";
  }

  const filteredCoupons = coupons.filter((coupon) => {
    const matchesSearch = coupon.code
      .toLowerCase()
      .includes(search.toLowerCase());

    const status = getStatus(coupon);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && status === "active") ||
      (filter === "inactive" && status === "inactive") ||
      (filter === "exhausted" && status === "exhausted") ||
      (filter === "newsletter" &&
        coupon.coupon_type === "newsletter") ||
      (filter === "promotion" &&
        coupon.coupon_type !== "newsletter");

    return matchesSearch && matchesFilter;
  });

  const activeCount = coupons.filter(
    (c) => getStatus(c) === "active"
  ).length;

  const totalUsage = coupons.reduce(
    (sum, c) => sum + Number(c.usage_count || 0),
    0
  );

  return (
    <div className="space-y-6 text-gray-900">

      {/* FEJLÉC */}

      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-orange-500 mb-1">
            Adminisztráció
          </p>

          <h1 className="text-2xl sm:text-3xl font-black">
            Kuponkezelő
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Promóciós és feliratkozási kuponok.
          </p>
        </div>

        <button
          onClick={fetchCoupons}
          className="shrink-0 px-3 py-2 border rounded-lg bg-white text-sm font-bold hover:bg-gray-50"
        >
          ↻ Frissítés
        </button>
      </div>

      {/* STATISZTIKÁK */}

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="bg-white border rounded-xl p-3 sm:p-4">
          <p className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase">
            Összes kupon
          </p>
          <p className="text-xl sm:text-2xl font-black mt-1">
            {coupons.length}
          </p>
        </div>

        <div className="bg-white border rounded-xl p-3 sm:p-4">
          <p className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase">
            Aktív
          </p>
          <p className="text-xl sm:text-2xl font-black text-green-600 mt-1">
            {activeCount}
          </p>
        </div>

        <div className="bg-white border rounded-xl p-3 sm:p-4">
          <p className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase">
            Felhasználás
          </p>
          <p className="text-xl sm:text-2xl font-black text-orange-500 mt-1">
            {totalUsage}
          </p>
        </div>
      </div>

      {/* KUPON LÉTREHOZÁSA */}

      <div className="bg-white border rounded-xl p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-black text-lg">
              {editingId
                ? "Kupon szerkesztése"
                : "Új kupon létrehozása"}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Kuponkód és kedvezmény beállítása.
            </p>
          </div>

          {editingId && (
            <button
              onClick={resetForm}
              type="button"
              className="text-sm font-bold text-red-500"
            >
              Mégse
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Kuponkód
              </label>
              <input
                type="text"
                placeholder="PL. PROMO20"
                value={newCoupon.code}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    code: e.target.value.toUpperCase(),
                  })
                }
                required
                className="w-full p-3 border rounded-lg font-bold uppercase outline-none focus:border-orange-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Kupon kategóriája
              </label>
              <select
                value={newCoupon.coupon_type}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    coupon_type: e.target.value,
                  })
                }
                className="w-full p-3 border rounded-lg bg-white outline-none focus:border-orange-400"
              >
                <option value="promotion">Saját promóciós kupon</option>
                <option value="newsletter">Feliratkozási kupon</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Kedvezmény típusa
              </label>
              <select
                value={newCoupon.discount_type}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    discount_type: e.target.value,
                  })
                }
                className="w-full p-3 border rounded-lg bg-white outline-none focus:border-orange-400"
              >
                <option value="percentage">Százalékos (%)</option>
                <option value="fixed">Fix összeg (Ft)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Kedvezmény mértéke
              </label>
              <input
                type="number"
                min="1"
                max={
                  newCoupon.discount_type === "percentage"
                    ? 100
                    : undefined
                }
                value={newCoupon.discount_value}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    discount_value: Number(e.target.value),
                  })
                }
                required
                className="w-full p-3 border rounded-lg outline-none focus:border-orange-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Minimum rendelési érték (Ft)
              </label>
              <input
                type="number"
                min="0"
                value={newCoupon.min_order_amount}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    min_order_amount: Number(e.target.value),
                  })
                }
                className="w-full p-3 border rounded-lg outline-none focus:border-orange-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Felhasználási limit
              </label>
              <input
                type="number"
                min="1"
                placeholder="Üresen hagyva: korlátlan"
                value={newCoupon.usage_limit}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    usage_limit: e.target.value,
                  })
                }
                className="w-full p-3 border rounded-lg outline-none focus:border-orange-400"
              />
            </div>
          </div>

          <p className="text-xs text-gray-500">
            Például 1 = egyszer használható, 100 = száz alkalom,
            üresen hagyva = korlátlan felhasználás.
          </p>

          <div className="bg-orange-50 border border-orange-100 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase text-orange-500">
                Előnézet
              </p>
              <p className="font-mono font-black text-lg">
                {newCoupon.code || "KUPONKÓD"}
              </p>
            </div>

            <p className="font-black text-orange-600">
              {newCoupon.discount_value}
              {newCoupon.discount_type === "percentage" ? "%" : " Ft"}
              {" "}kedvezmény
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-6 py-3 bg-black text-white rounded-lg font-bold text-sm hover:bg-orange-500 transition disabled:opacity-50"
          >
            {saving
              ? "Mentés..."
              : editingId
                ? "Módosítások mentése"
                : "+ Kupon létrehozása"}
          </button>
        </form>
      </div>

      {/* KUPONLISTA */}

      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-black">
            Kuponok kezelése
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {filteredCoupons.length} kupon található.
          </p>
        </div>

        {/* KERESÉS ÉS SZŰRÉS */}

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Kupon keresése..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-0 p-3 border rounded-lg bg-white outline-none focus:border-orange-400"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="p-3 border rounded-lg bg-white font-medium outline-none"
          >
            <option value="all">Összes kupon</option>
            <option value="active">Aktív kuponok</option>
            <option value="inactive">Letiltott kuponok</option>
            <option value="exhausted">Kimerített kuponok</option>
            <option value="newsletter">Feliratkozási kuponok</option>
            <option value="promotion">Promóciós kuponok</option>
          </select>
        </div>

        {/* LISTA */}

        <div className="bg-white border rounded-xl overflow-hidden">

          {loading ? (
            <div className="p-8 text-center text-gray-500">
              Kuponok betöltése...
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Nem található kupon.
            </div>
          ) : (
            <>
              {/* OSZLOPFEJLÉC - DESKTOP */}

              <div className="hidden lg:grid grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto] gap-3 px-4 py-3 bg-gray-50 border-b text-[10px] font-black uppercase tracking-wide text-gray-500">
                <span>Kupon</span>
                <span>Típus</span>
                <span>Kedvezmény</span>
                <span>Felhasználás</span>
                <span>Állapot</span>
                <span>Műveletek</span>
              </div>

              {/* KUPONSOROK */}

              {filteredCoupons.map((coupon) => {
                const status = getStatus(coupon);

                return (
                  <div
                    key={coupon.id}
                    className="px-3 sm:px-4 py-4 border-b last:border-b-0 hover:bg-gray-50 transition"
                  >
                    <div className="grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto] gap-x-3 gap-y-3 items-center">

                      {/* KÓD */}

                      <div className="col-span-2 lg:col-span-1 min-w-0">
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">
                          Kuponkód
                        </p>
                        <p className="font-mono font-black text-orange-600 text-base sm:text-lg break-all">
                          {coupon.code}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1">
                          {formatDate(coupon.created_at)}
                        </p>
                      </div>

                      {/* TÍPUS */}

                      <div>
                        <p className="lg:hidden text-[10px] text-gray-400 font-bold uppercase mb-1">
                          Típus
                        </p>
                        <p className="text-xs sm:text-sm font-semibold">
                          {coupon.coupon_type === "newsletter"
                            ? "Feliratkozási"
                            : "Promóciós"}
                        </p>
                      </div>

                      {/* KEDVEZMÉNY */}

                      <div>
                        <p className="lg:hidden text-[10px] text-gray-400 font-bold uppercase mb-1">
                          Kedvezmény
                        </p>
                        <p className="text-sm font-black">
                          {coupon.discount_type === "percentage"
                            ? `${coupon.discount_value}%`
                            : formatPrice(coupon.discount_value)}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          Minimum: {formatPrice(coupon.min_order_amount)}
                        </p>
                      </div>

                      {/* FELHASZNÁLÁS */}

                      <div>
                        <p className="lg:hidden text-[10px] text-gray-400 font-bold uppercase mb-1">
                          Felhasználás
                        </p>
                        <p className="text-sm font-bold">
                          {coupon.usage_count || 0}
                          <span className="text-gray-400 font-normal">
                            {" "}/{" "}
                            {coupon.usage_limit ?? "∞"}
                          </span>
                        </p>
                      </div>

                      {/* ÁLLAPOT */}

                      <div>
                        <p className="lg:hidden text-[10px] text-gray-400 font-bold uppercase mb-1">
                          Állapot
                        </p>
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            status === "active"
                              ? "bg-green-50 text-green-700"
                              : status === "inactive"
                                ? "bg-red-50 text-red-600"
                                : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {status === "active"
                            ? "Aktív"
                            : status === "inactive"
                              ? "Letiltva"
                              : "Kimerítve"}
                        </span>
                      </div>

                      {/* MŰVELETEK */}

                      <div className="col-span-2 lg:col-span-1 flex flex-wrap gap-2 pt-2 lg:pt-0 border-t lg:border-0">
                        <button
                          onClick={() => editCoupon(coupon)}
                          className="flex-1 lg:flex-none px-3 py-2 bg-gray-100 rounded-lg text-xs font-bold hover:bg-gray-200"
                        >
                          Szerkesztés
                        </button>

                        <button
                          onClick={() => toggleActive(coupon)}
                          disabled={status === "exhausted"}
                          className="flex-1 lg:flex-none px-3 py-2 bg-orange-50 text-orange-600 rounded-lg text-xs font-bold hover:bg-orange-100 disabled:opacity-40"
                        >
                          {coupon.is_active === false
                            ? "Aktiválás"
                            : "Letiltás"}
                        </button>

                        <button
                          onClick={() => deleteCoupon(coupon.id)}
                          className="px-3 py-2 bg-red-50 text-red-500 rounded-lg text-xs font-bold hover:bg-red-100"
                        >
                          Törlés
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
