
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ArrowLeft, LoaderCircle, Save, Truck } from "lucide-react";

type DeliverySettings = {
  storeCity: string;
  withinCityFee: number;
  outsideCityFee: number;
  freeDeliveryAbove: number | null;
  isEnabled: boolean;
  isConfigured: boolean;
};

type ApiResponse = {
  success: boolean;
  error?: string;
  settings?: DeliverySettings;
};

const API = "/api/admin/delivery-settings";

export default function AdminDeliveryPage() {
  const [city, setCity] = useState("");
  const [withinFee, setWithinFee] = useState("");
  const [outsideFee, setOutsideFee] = useState("");
  const [threshold, setThreshold] = useState("");
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function applySettings(settings: DeliverySettings) {
    setCity(settings.storeCity);
    setWithinFee(String(settings.withinCityFee));
    setOutsideFee(String(settings.outsideCityFee));
    setThreshold(
      settings.freeDeliveryAbove &&
      settings.freeDeliveryAbove > 0
        ? String(settings.freeDeliveryAbove)
        : ""
    );
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadSettings() {
      try {
        const response = await fetch(API, {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const data = (await response.json()) as ApiResponse;

        if (!response.ok || !data.success || !data.settings) {
          throw new Error(
            data.error || "Unable to load delivery settings."
          );
        }

        if (controller.signal.aborted) return;

        applySettings(data.settings);
        setLoaded(true);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load delivery settings."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadSettings();

    return () => controller.abort();
  }, []);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving || !loaded) return;

    setError("");
    setMessage("");

    const withinCityFee = Number(withinFee);
    const outsideCityFee = Number(outsideFee);

    const freeDeliveryAbove =
      threshold.trim() === "" || Number(threshold) === 0
        ? null
        : Number(threshold);

    if (
      city.trim().length < 2 ||
      withinFee.trim() === "" ||
      outsideFee.trim() === "" ||
      !Number.isSafeInteger(withinCityFee) ||
      !Number.isSafeInteger(outsideCityFee) ||
      withinCityFee < 0 ||
      outsideCityFee < 0 ||
      (
        freeDeliveryAbove !== null &&
        (
          !Number.isSafeInteger(freeDeliveryAbove) ||
          freeDeliveryAbove < 0
        )
      )
    ) {
      setError("Please enter valid delivery settings.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(API, {
        method: "PUT",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          storeCity: city.trim(),
          withinCityFee,
          outsideCityFee,
          freeDeliveryAbove,
          isEnabled: true,
        }),
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.success || !data.settings) {
        throw new Error(
          data.error || "Unable to save delivery settings."
        );
      }

      applySettings(data.settings);

      setMessage(
        "Delivery settings saved. Updated charges will appear at checkout."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save delivery settings."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full border border-burgundy/20 bg-white px-4 py-3 outline-none transition focus:border-burgundy";

  return (
    <section className="mx-auto min-h-[75vh] max-w-[1100px] px-5 py-14 md:px-10 md:py-20">
      <Link
        to="/admin"
        className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-burgundy"
      >
        <ArrowLeft size={17} />
        Back to dashboard
      </Link>

      <p className="mt-10 text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
        Jeanyous Official / Administration
      </p>

      <h1 className="mt-3 text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl">
        DELIVERY SETTINGS.
      </h1>

      <p className="mt-4 text-sm leading-7 text-neutral-600">
        Manage delivery charges across Pakistan.
        All prices are in PKR.
      </p>

      {loading ? (
        <div className="mt-12 flex items-center gap-3 text-neutral-600">
          <LoaderCircle size={20} className="animate-spin" />
          Loading settings...
        </div>
      ) : !loaded ? (
        <div
          role="alert"
          className="mt-10 border border-red-200 bg-red-50 p-5 text-red-700"
        >
          {error || "Unable to load delivery settings."}
        </div>
      ) : (
        <form onSubmit={handleSave} className="mt-10 space-y-7">
          <fieldset
            disabled={saving}
            className="border border-burgundy/15 bg-[#F5EBDD] p-6 sm:p-8"
          >
            <div className="flex items-center gap-3">
              <Truck size={25} className="text-burgundy" />
              <h2 className="text-xl font-bold">
                Delivery Pricing
              </h2>
            </div>

            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              <label className="block text-sm font-semibold sm:col-span-2">
                Store City
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore"
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-semibold">
                {city.trim() || "Store City"} Delivery Fee (Rs.)
                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={withinFee}
                  onChange={(e) => setWithinFee(e.target.value)}
                  className={inputClass}
                />
                <span className="mt-2 block text-xs font-normal text-neutral-500">
                  Delivery within your store city.
                </span>
              </label>

              <label className="block text-sm font-semibold">
                Other Cities Delivery Fee (Rs.)
                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={outsideFee}
                  onChange={(e) => setOutsideFee(e.target.value)}
                  className={inputClass}
                />
                <span className="mt-2 block text-xs font-normal text-neutral-500">
                  Delivery to all other cities.
                </span>
              </label>

              <label className="block text-sm font-semibold sm:col-span-2">
                Free Delivery Minimum Order (Optional)
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  placeholder="Leave empty to disable free delivery"
                  className={inputClass}
                />
                <span className="mt-2 block text-xs font-normal leading-5 text-neutral-500">
                  Leave empty or enter 0 to disable free delivery.
                  Otherwise, orders at or above this amount
                  receive free delivery.
                </span>
              </label>
            </div>

            <div className="mt-8 space-y-4 border-t border-burgundy/15 pt-6 text-sm">
              <h3 className="font-bold uppercase tracking-wider text-burgundy">
                Delivery Preview
              </h3>

              <div className="flex justify-between gap-4">
                <span>{city || "Store City"}</span>
                <strong>
                  Rs. {Number(withinFee || 0).toLocaleString("en-PK")}
                </strong>
              </div>

              <div className="flex justify-between gap-4">
                <span>Other Cities</span>
                <strong>
                  Rs. {Number(outsideFee || 0).toLocaleString("en-PK")}
                </strong>
              </div>

              <div className="flex justify-between gap-4">
                <span>Free Delivery</span>
                <strong>
                  {Number(threshold) > 0
                    ? `From Rs. ${Number(threshold).toLocaleString("en-PK")}`
                    : "Disabled"}
                </strong>
              </div>
            </div>
          </fieldset>

          {message && (
            <div
              role="status"
              className="border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700"
            >
              {message}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-3 bg-burgundy px-8 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#5f080f] disabled:opacity-60 sm:w-auto"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saving..." : "Save Delivery Settings"}
          </button>
        </form>
      )}
    </section>
  );
}
