// Cashfree v3 drop-in helper.
//
// - Lazy-loads the SDK from CDN on first use so we don't ship it on every
//   page load.
// - When the server is in stub mode (provider === "stub"), we don't try to
//   open the SDK (the session id is fake and would error). We resolve the
//   promise after a short delay so the dev UX still shows a "paid" state.
//
// To switch to real payments, set CASHFREE_APP_ID + CASHFREE_SECRET_KEY in the
// API server env. The server then returns provider === "cashfree" and a real
// paymentSessionId that this helper will hand to the SDK.

const CASHFREE_SDK_URL = "https://sdk.cashfree.com/js/v3/cashfree.js";

type CashfreeMode = "sandbox" | "production";

type CheckoutResult =
  | { status: "success"; orderId?: string }
  | { status: "failure"; reason: string }
  | { status: "cancelled" };

type CashfreeCtor = new (opts: { mode: CashfreeMode }) => {
  checkout: (opts: { paymentSessionId: string; redirectTarget?: "_modal" | "_self" | "_blank" }) => Promise<unknown>;
};

declare global {
  interface Window {
    Cashfree?: CashfreeCtor;
  }
}

let sdkPromise: Promise<CashfreeCtor> | null = null;

function loadCashfreeSdk(): Promise<CashfreeCtor> {
  if (window.Cashfree) return Promise.resolve(window.Cashfree);
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise<CashfreeCtor>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CASHFREE_SDK_URL}"]`);
    const script = existing ?? document.createElement("script");
    if (!existing) {
      script.src = CASHFREE_SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => {
      if (window.Cashfree) resolve(window.Cashfree);
      else reject(new Error("Cashfree SDK loaded but window.Cashfree is undefined"));
    });
    script.addEventListener("error", () => reject(new Error("Failed to load Cashfree SDK")));
  });

  return sdkPromise;
}

export interface CashfreeCheckoutArgs {
  provider: "cashfree" | "stub" | string;
  paymentSessionId: string;
  mode?: CashfreeMode;
}

export async function openCashfreeCheckout(args: CashfreeCheckoutArgs): Promise<CheckoutResult> {
  if (args.provider === "stub") {
    await new Promise((r) => setTimeout(r, 800));
    return { status: "success" };
  }

  const Cashfree = await loadCashfreeSdk();
  const cashfree = new Cashfree({ mode: args.mode ?? "sandbox" });

  try {
    const result = (await cashfree.checkout({
      paymentSessionId: args.paymentSessionId,
      redirectTarget: "_modal",
    })) as { error?: { message?: string }; redirect?: boolean; paymentDetails?: { paymentMessage?: string } };

    if (result?.error?.message) {
      return { status: "failure", reason: result.error.message };
    }
    return { status: "success" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes("cancel")) return { status: "cancelled" };
    return { status: "failure", reason: msg };
  }
}
