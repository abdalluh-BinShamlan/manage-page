using System;
using System.Collections.Generic;
using System.Linq;

namespace BridgeJunction.WinForms;

public enum UserRole
{
    Customer,
    Seller,
    Manager
}

public class Product
{
    public string Id { get; set; } = "";
    public string Sku { get; set; } = "";
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";
    public string Description { get; set; } = "";
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public string Unit { get; set; } = "قطعة";

    public string StockStatusLabel =>
        Stock == 0 ? "نفذ من المخزون" : Stock <= 10 ? "مخزون منخفض" : "متوفر";
}

public class Customer
{
    public string Id { get; set; } = "";
    public string FullName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Email { get; set; } = "";
    public string Company { get; set; } = "";
    public string CityAddress { get; set; } = "";
    public decimal CreditLimit { get; set; }
    public string Notes { get; set; } = "";
}

public class Seller
{
    public string Id { get; set; } = "";
    public string FullName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Email { get; set; } = "";
    public string Department { get; set; } = "";
    public string CrNumber { get; set; } = "";
    public decimal CommissionRate { get; set; }
    public int OrdersCount { get; set; }
    public decimal TotalSales { get; set; }
}

public class Order
{
    public string Id { get; set; } = "";
    public string CustomerName { get; set; } = "";
    public int ItemsCount { get; set; }
    public decimal Total { get; set; }
    public string Status { get; set; } = "قيد المراجعة";
}

public class Invoice
{
    public string Id { get; set; } = "";
    public string Date { get; set; } = "";
    public decimal Amount { get; set; }
    public bool IsPaid { get; set; }
    public string StatusLabel => IsPaid ? "مسددة" : "مستحق الدفع";
}

public class SalesReturn
{
    public string Id { get; set; } = "";
    public string InvoiceNumber { get; set; } = "";
    public string ProductName { get; set; } = "";
    public int Quantity { get; set; }
    public string Reason { get; set; } = "";
    public string Status { get; set; } = "معتمد";
}

public class CartItem
{
    public Product Product { get; set; } = null!;
    public int Quantity { get; set; }
    public decimal LineTotal => Product.Price * Quantity;
}

public sealed class AppStore
{
    public static AppStore Instance { get; } = new();

    public string CurrentUserName { get; private set; } = "سعيد أحمد";
    public UserRole CurrentRole { get; private set; } = UserRole.Manager;

    public List<Product> Products { get; } = new()
    {
        new Product
        {
            Id = "prd-1", Sku = "BJ-PRD-1042", Name = "طابعة باركود حرارية لاسلكية",
            Category = "أجهزة نقاط البيع", Description = "تدعم البلوتوث والطباعة السريعة لفواتير نقاط البيع.",
            Price = 450m, Stock = 42, Unit = "قطعة"
        },
        new Product
        {
            Id = "prd-2", Sku = "BJ-PRD-1088", Name = "قارئ باركود ثنائي الأبعاد USB",
            Category = "أجهزة نقاط البيع", Description = "قراءة فورية لرموز QR والباركود من الشاشات والملصقات.",
            Price = 215m, Stock = 6, Unit = "قطعة"
        },
        new Product
        {
            Id = "prd-3", Sku = "BJ-SUP-2015", Name = "ورق إيصالات حراري 80 ملم (كرتون)",
            Category = "مستلزمات مكتبية", Description = "كرتون يحتوي على 50 لفة عالية الجودة.",
            Price = 180m, Stock = 120, Unit = "كرتون"
        },
        new Product
        {
            Id = "prd-4", Sku = "BJ-ACC-3011", Name = "درج نقدية معدني 5 خانات",
            Category = "ملحقات وكابلات", Description = "درج نقدية فولاذي متين مزود بقفل أمان.",
            Price = 320m, Stock = 0, Unit = "قطعة"
        }
    };

    public List<Seller> Sellers { get; } = new()
    {
        new Seller
        {
            Id = "sel-1", FullName = "فهد ناصر القحطاني", Phone = "0554128900",
            Email = "seller@bridgejunction.sa", Department = "أجهزة نقاط البيع",
            CrNumber = "1010482911", CommissionRate = 5m, OrdersCount = 148, TotalSales = 72400m
        },
        new Seller
        {
            Id = "sel-2", FullName = "سلمان عبدالعزيز الحربي", Phone = "0508912344",
            Email = "salman@bridgejunction.sa", Department = "مستلزمات مكتبية",
            CrNumber = "1010739204", CommissionRate = 5m, OrdersCount = 119, TotalSales = 49820m
        },
        new Seller
        {
            Id = "sel-3", FullName = "ريم محمد الدوسري", Phone = "0543219877",
            Email = "reem@bridgejunction.sa", Department = "ملحقات وكابلات",
            CrNumber = "1010928172", CommissionRate = 5m, OrdersCount = 75, TotalSales = 26300m
        }
    };

    public List<Customer> Customers { get; } = new()
    {
        new Customer
        {
            Id = "cus-1", FullName = "خالد عبدالله السالم", Phone = "0501122334",
            Email = "customer@bridgejunction.sa", Company = "متاجر السالم التجارية",
            CityAddress = "الرياض — حي العليا", CreditLimit = 15000m
        },
        new Customer
        {
            Id = "cus-2", FullName = "مؤسسة آفاق للتجارة", Phone = "0559988776",
            Email = "orders@afaq-trade.sa", Company = "مؤسسة آفاق للتجارة",
            CityAddress = "جدة — طريق الملك فهد", CreditLimit = 25000m
        }
    };

    public List<Order> Orders { get; } = new()
    {
        new Order { Id = "#ORD-4091", CustomerName = "خالد عبدالله السالم", ItemsCount = 3, Total = 1350m, Status = "بانتظار التجهيز" },
        new Order { Id = "#ORD-4092", CustomerName = "مؤسسة آفاق للتجارة", ItemsCount = 5, Total = 2890m, Status = "بانتظار التجهيز" }
    };

    public List<Invoice> Invoices { get; } = new()
    {
        new Invoice { Id = "INV-2026-884", Date = "2026-12-01", Amount = 3450m, IsPaid = false },
        new Invoice { Id = "INV-2026-812", Date = "2026-11-18", Amount = 2000m, IsPaid = true }
    };

    public List<SalesReturn> Returns { get; } = new()
    {
        new SalesReturn
        {
            Id = "RET-101", InvoiceNumber = "INV-2026-812",
            ProductName = "قارئ باركود ثنائي الأبعاد USB", Quantity = 1,
            Reason = "استبدال بموديل لاسلكي", Status = "معتمد بالمخزون"
        }
    };

    public List<CartItem> Cart { get; } = new();
    public decimal CreditLimitTotal { get; } = 15000m;
    public decimal LastPaymentAmount { get; private set; } = 2000m;

    private AppStore()
    {
        Cart.Add(new CartItem { Product = Products[0], Quantity = 2 });
        Cart.Add(new CartItem { Product = Products[2], Quantity = 1 });
    }

    public void Login(UserRole role, string identifier)
    {
        CurrentRole = role;
        if (!string.IsNullOrWhiteSpace(identifier) && !identifier.Contains('@'))
        {
            CurrentUserName = identifier.Trim();
            return;
        }

        CurrentUserName = role switch
        {
            UserRole.Manager => "سعيد أحمد",
            UserRole.Seller => "فهد القحطاني",
            _ => "خالد السالم"
        };
    }

    public void AddToCart(Product product)
    {
        if (product.Stock <= 0) return;
        var existing = Cart.FirstOrDefault(c => c.Product.Id == product.Id);
        if (existing != null) existing.Quantity++;
        else Cart.Add(new CartItem { Product = product, Quantity = 1 });
    }

    public Order? CheckoutCart()
    {
        if (Cart.Count == 0) return null;
        decimal subtotal = Cart.Sum(c => c.LineTotal);
        decimal total = Math.Round(subtotal * 1.15m, 0);
        int count = Cart.Sum(c => c.Quantity);

        var order = new Order
        {
            Id = $"#ORD-{4093 + Orders.Count}",
            CustomerName = CurrentUserName,
            ItemsCount = count,
            Total = total,
            Status = "بانتظار التجهيز"
        };
        Orders.Insert(0, order);

        Invoices.Insert(0, new Invoice
        {
            Id = $"INV-2026-{885 + Invoices.Count}",
            Date = DateTime.Now.ToString("yyyy-MM-dd"),
            Amount = total,
            IsPaid = false
        });

        foreach (var item in Cart)
        {
            item.Product.Stock = Math.Max(0, item.Product.Stock - item.Quantity);
        }
        Cart.Clear();
        return order;
    }

    public void PayInvoice(Invoice inv)
    {
        if (inv.IsPaid) return;
        inv.IsPaid = true;
        LastPaymentAmount = inv.Amount;
    }
}
