import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CATEGORY_LABELS,
  INITIAL_CART,
  INITIAL_CUSTOMERS,
  INITIAL_INVOICES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RETURNS,
  INITIAL_SELLERS,
} from '../data/initialStore';
import {
  AuthSession,
  CartItem,
  Customer,
  Invoice,
  Order,
  Product,
  SalesReturn,
  Seller,
  UserRole,
} from '../types/store';

interface StoreState {
  products: Product[];
  customers: Customer[];
  sellers: Seller[];
  orders: Order[];
  invoices: Invoice[];
  returns: SalesReturn[];
  cart: CartItem[];
  creditLimitTotal: number;
  lastPaymentAmount: number;
}

interface StoreContextValue extends StoreState {
  session: AuthSession | null;
  login: (role: UserRole, identifier: string) => void;
  logout: () => void;
  addCustomer: (input: Omit<Customer, 'id' | 'createdAt'>) => Customer;
  addSeller: (input: Omit<Seller, 'id' | 'ordersCount' | 'totalSales'>) => Seller;
  addProduct: (input: {
    name: string;
    sku: string;
    categoryKey: Product['categoryKey'];
    price: number;
    stock: number;
    unit: string;
    description: string;
  }) => Product;
  updateProductPrice: (productId: string, newPrice: number) => void;
  updateProductStock: (productId: string, newStock: number) => void;
  acceptOrder: (orderId: string) => void;
  completeOrder: (orderId: string) => void;
  addToCart: (productId: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  checkoutCart: () => Order | null;
  payInvoice: (invoiceId: string) => void;
  submitSalesReturn: (input: {
    invoiceNumber: string;
    productName: string;
    quantity: number;
    reason: string;
    source: 'seller' | 'customer';
  }) => SalesReturn;
  approveReturn: (returnId: string) => void;
}

const STORAGE_KEY = 'bridge_junction_store_v1';

const DEFAULT_STATE: StoreState = {
  products: INITIAL_PRODUCTS,
  customers: INITIAL_CUSTOMERS,
  sellers: INITIAL_SELLERS,
  orders: INITIAL_ORDERS,
  invoices: INITIAL_INVOICES,
  returns: INITIAL_RETURNS,
  cart: INITIAL_CART,
  creditLimitTotal: 15000,
  lastPaymentAmount: 2000,
};

const ROLE_DEFAULT_PROFILE: Record<UserRole, { displayName: string; email: string }> = {
  manager: { displayName: 'سعيد أحمد', email: 'manager@bridgejunction.sa' },
  seller: { displayName: 'فهد القحطاني', email: 'seller@bridgejunction.sa' },
  customer: { displayName: 'خالد السالم', email: 'customer@bridgejunction.sa' },
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to default state if storage is unavailable
    }
    return DEFAULT_STATE;
  });

  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const login = (role: UserRole, identifier: string) => {
    const profile = ROLE_DEFAULT_PROFILE[role];
    const trimmed = identifier.trim();
    const displayName =
      trimmed && !trimmed.includes('@') ? trimmed : profile.displayName;
    const email = trimmed && trimmed.includes('@') ? trimmed : profile.email;
    setSession({ role, displayName, email });
  };

  const logout = () => {
    setSession(null);
  };

  const addCustomer = (input: Omit<Customer, 'id' | 'createdAt'>): Customer => {
    const newCustomer: Customer = {
      ...input,
      id: `cus-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      customers: [newCustomer, ...prev.customers],
    }));
    return newCustomer;
  };

  const addSeller = (
    input: Omit<Seller, 'id' | 'ordersCount' | 'totalSales'>
  ): Seller => {
    const newSeller: Seller = {
      ...input,
      id: `sel-${Date.now()}`,
      ordersCount: 0,
      totalSales: 0,
    };
    setState((prev) => ({
      ...prev,
      sellers: [...prev.sellers, newSeller],
    }));
    return newSeller;
  };

  const addProduct = (input: {
    name: string;
    sku: string;
    categoryKey: Product['categoryKey'];
    price: number;
    stock: number;
    unit: string;
    description: string;
  }): Product => {
    const newProduct: Product = {
      id: `prd-${Date.now()}`,
      sku: input.sku.trim(),
      name: input.name.trim(),
      categoryKey: input.categoryKey,
      category: CATEGORY_LABELS[input.categoryKey],
      price: input.price,
      stock: input.stock,
      unit: input.unit.trim() || 'قطعة',
      description:
        input.description.trim() || 'منتج مضاف حديثاً إلى متجر Bridge Junction.',
    };
    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }));
    return newProduct;
  };

  const updateProductPrice = (productId: string, newPrice: number) => {
    if (Number.isNaN(newPrice) || newPrice <= 0) return;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, price: newPrice } : p
      ),
    }));
  };

  const updateProductStock = (productId: string, newStock: number) => {
    if (Number.isNaN(newStock) || newStock < 0) return;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: newStock } : p
      ),
    }));
  };

  const acceptOrder = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.id === orderId ? { ...ord, status: 'processing' } : ord
      ),
    }));
  };

  const completeOrder = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.id === orderId ? { ...ord, status: 'completed' } : ord
      ),
    }));
  };

  const addToCart = (productId: string) => {
    setState((prev) => {
      const existing = prev.cart.find((item) => item.productId === productId);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return {
        ...prev,
        cart: [...prev.cart, { productId, quantity: 1 }],
      };
    });
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0),
    }));
  };

  const removeFromCart = (productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.productId !== productId),
    }));
  };

  const checkoutCart = (): Order | null => {
    if (state.cart.length === 0) return null;
    const detailedItems = state.cart
      .map((item) => {
        const product = state.products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          quantity: item.quantity,
          unitPrice: product.price,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (detailedItems.length === 0) return null;

    const subtotal = detailedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const totalWithVat = Math.round(subtotal * 1.15);
    const totalCount = detailedItems.reduce((sum, i) => sum + i.quantity, 0);

    const orderNum = 4093 + state.orders.length;
    const invoiceNum = 885 + state.invoices.length;
    const today = new Date().toISOString().slice(0, 10);

    const newOrder: Order = {
      id: `#ORD-${orderNum}`,
      customerName: session?.displayName || 'خالد عبدالله السالم',
      itemsCount: totalCount,
      total: totalWithVat,
      status: 'pending',
      createdAt: today,
      items: detailedItems.map(({ sku, name, quantity, unitPrice }) => ({
        sku,
        name,
        quantity,
        unitPrice,
      })),
    };

    const newInvoice: Invoice = {
      id: `INV-2026-${invoiceNum}`,
      date: today,
      amount: totalWithVat,
      status: 'due',
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      invoices: [newInvoice, ...prev.invoices],
      cart: [],
      products: prev.products.map((p) => {
        const bought = detailedItems.find((d) => d.productId === p.id);
        return bought
          ? { ...p, stock: Math.max(0, p.stock - bought.quantity) }
          : p;
      }),
    }));

    return newOrder;
  };

  const payInvoice = (invoiceId: string) => {
    setState((prev) => {
      const target = prev.invoices.find((inv) => inv.id === invoiceId);
      if (!target || target.status === 'paid') return prev;
      return {
        ...prev,
        lastPaymentAmount: target.amount,
        invoices: prev.invoices.map((inv) =>
          inv.id === invoiceId ? { ...inv, status: 'paid' } : inv
        ),
      };
    });
  };

  const submitSalesReturn = (input: {
    invoiceNumber: string;
    productName: string;
    quantity: number;
    reason: string;
    source: 'seller' | 'customer';
  }): SalesReturn => {
    const newReturn: SalesReturn = {
      id: `RET-${102 + state.returns.length}`,
      invoiceNumber: input.invoiceNumber.trim(),
      productName: input.productName.trim(),
      quantity: input.quantity,
      reason: input.reason.trim(),
      source: input.source,
      status: input.source === 'seller' ? 'approved' : 'pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      returns: [newReturn, ...prev.returns],
      products:
        input.source === 'seller'
          ? prev.products.map((p) =>
              p.name.includes(input.productName.trim())
                ? { ...p, stock: p.stock + input.quantity }
                : p
            )
          : prev.products,
    }));

    return newReturn;
  };

  const approveReturn = (returnId: string) => {
    setState((prev) => {
      const target = prev.returns.find((r) => r.id === returnId);
      if (!target || target.status === 'approved') return prev;
      return {
        ...prev,
        returns: prev.returns.map((r) =>
          r.id === returnId ? { ...r, status: 'approved' } : r
        ),
        products: prev.products.map((p) =>
          p.name.includes(target.productName)
            ? { ...p, stock: p.stock + target.quantity }
            : p
        ),
      };
    });
  };

  return (
    <StoreContext.Provider
      value={{
        ...state,
        session,
        login,
        logout,
        addCustomer,
        addSeller,
        addProduct,
        updateProductPrice,
        updateProductStock,
        acceptOrder,
        completeOrder,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        checkoutCart,
        payInvoice,
        submitSalesReturn,
        approveReturn,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
