"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import type { CartItem, CurrencyCode, ProductItem } from "@/types/store";

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  subtotalBDT: number;
  subtotalUSD: number;
  wishlist: string[];
  currency: CurrencyCode;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: ProductItem | null;
  setCurrency: (c: CurrencyCode) => void;
  toggleCurrency: () => void;
  addToCart: (item: CartItem, openDrawer?: boolean) => void;
  updateCartQuantity: (productSlug: string, size: string, color: string, quantity: number) => void;
  removeFromCart: (productSlug: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productSlug: string, productName?: string) => void;
  isWishlisted: (productSlug: string) => boolean;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (product: ProductItem) => void;
  closeQuickView: () => void;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "jaifa_bag_v1";
const WISHLIST_KEY = "jaifa_wishlist_v1";
const CURRENCY_KEY = "jaifa_currency_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>("BDT");
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const savedCart = localStorage.getItem(CART_KEY);
        if (savedCart) setCart(JSON.parse(savedCart));

        const savedWishlist = localStorage.getItem(WISHLIST_KEY);
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

        const savedCurrency = localStorage.getItem(CURRENCY_KEY);
        if (savedCurrency === "USD" || savedCurrency === "BDT") {
          setCurrencyState(savedCurrency);
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  // Sync wishlist with MongoDB when signed in
  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.email) return;
    fetch("/api/wishlist")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.wishlist) && data.wishlist.length > 0) {
          setWishlist((prev) => Array.from(new Set([...prev, ...data.wishlist])));
        }
      })
      .catch(() => {});
  }, [status, session?.user?.email]);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    try {
      localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrency(currency === "BDT" ? "USD" : "BDT");
  }, [currency, setCurrency]);

  const addToCart = useCallback(
    (item: CartItem, openDrawer = true) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) =>
            i.productSlug === item.productSlug &&
            i.size === item.size &&
            i.color === item.color
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + item.quantity };
          return copy;
        }
        return [...prev, item];
      });
      if (openDrawer) {
        setIsCartOpen(true);
      } else {
        showToast(`${item.name} added to your bag`);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productSlug: string, size: string, color: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter(
            (i) => !(i.productSlug === productSlug && i.size === size && i.color === color)
          )
        );
        return;
      }
      setCart((prev) =>
        prev.map((i) =>
          i.productSlug === productSlug && i.size === size && i.color === color
            ? { ...i, quantity }
            : i
        )
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productSlug: string, size: string, color: string) => {
      setCart((prev) =>
        prev.filter(
          (i) => !(i.productSlug === productSlug && i.size === size && i.color === color)
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productSlug: string, productName?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productSlug);
        const next = exists
          ? prev.filter((s) => s !== productSlug)
          : [...prev, productSlug];

        showToast(
          exists
            ? `${productName || "Piece"} removed from wishlist`
            : `${productName || "Piece"} saved to wishlist`
        );

        if (status === "authenticated") {
          fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ wishlist: next }),
          }).catch(() => {});
        }
        return next;
      });
    },
    [showToast, status]
  );

  const isWishlisted = useCallback(
    (productSlug: string) => wishlist.includes(productSlug),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotalBDT = useMemo(
    () => cart.reduce((sum, item) => sum + item.priceBDT * item.quantity, 0),
    [cart]
  );

  const subtotalUSD = useMemo(
    () => cart.reduce((sum, item) => sum + item.priceUSD * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount,
      subtotalBDT,
      subtotalUSD,
      wishlist,
      currency,
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      setCurrency,
      toggleCurrency,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      openQuickView: (p) => setQuickViewProduct(p),
      closeQuickView: () => setQuickViewProduct(null),
      showToast,
    }),
    [
      cart,
      cartCount,
      subtotalBDT,
      subtotalUSD,
      wishlist,
      currency,
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      setCurrency,
      toggleCurrency,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      showToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 right-6 z-[90] flex items-center gap-3 border border-[#DFC4C8]/40 bg-[#342327] px-5 py-3.5 text-xs tracking-wide text-[#FDF7F5] shadow-lg"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#9A5665] text-[#FDF7F5]">
              <Check className="h-3 w-3" />
            </span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
