using System;
using System.Drawing;
using System.Linq;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

public class SellerForm : Form
{
    private readonly Panel _contentHost = new() { Dock = DockStyle.Fill, Padding = new Padding(24), BackColor = Theme.Surface };
    private readonly Label _lblHeaderTitle = new() { Font = Theme.HeadlineMd, ForeColor = Theme.TextPrimary, AutoSize = true, Location = new Point(24, 14) };
    private readonly Label _lblHeaderSub = new() { Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(24, 44) };
    private Button _navOverview = null!;
    private Button _navPrice = null!;
    private Button _navOrders = null!;
    private Button _navReturns = null!;

    public bool LoggedOut { get; private set; }

    public SellerForm()
    {
        Theme.ConfigureRtlForm(this, "واجهة البائع — Bridge Junction");

        var sidebar = new Panel { Dock = DockStyle.Left, Width = 250, BackColor = Theme.BrandCharcoal };
        var sidebarHeader = Theme.BuildSidebarHeader("بوابة البائع");
        _navOverview = Theme.CreateSidebarNavButton("الرئيسية", true);
        var navAddProduct = Theme.CreateSidebarNavButton("إضافة منتج", false);
        _navPrice = Theme.CreateSidebarNavButton("تعديل سعر", false);
        _navOrders = Theme.CreateSidebarNavButton("استقبال طلبات", false);
        _navReturns = Theme.CreateSidebarNavButton("عمل راجع مبيعات", false);

        _navOverview.Click += (_, _) => ShowOverview();
        navAddProduct.Click += (_, _) => { using var f = new AddProductForm(); f.ShowDialog(this); ShowOverview(); };
        _navPrice.Click += (_, _) => ShowEditPrices();
        _navOrders.Click += (_, _) => ShowOrders();
        _navReturns.Click += (_, _) => ShowReturns();

        var footer = new Panel { Dock = DockStyle.Bottom, Height = 68, BackColor = Theme.BrandCharcoal, Padding = new Padding(14) };
        var lblUser = new Label { Text = AppStore.Instance.CurrentUserName, ForeColor = Color.White, Font = Theme.LabelMd, AutoSize = true, Location = new Point(14, 14) };
        var lblRole = new Label { Text = "بائع معتمد", ForeColor = Theme.BrandSilver, Font = new Font("Segoe UI", 8.5f), AutoSize = true, Location = new Point(14, 36) };
        var btnLogout = Theme.CreateSecondaryButton("خروج", 64, 30);
        btnLogout.Location = new Point(168, 18);
        btnLogout.Click += (_, _) => { LoggedOut = true; Close(); };
        footer.Controls.AddRange(new Control[] { lblUser, lblRole, btnLogout });

        sidebar.Controls.Add(_navReturns);
        sidebar.Controls.Add(_navOrders);
        sidebar.Controls.Add(_navPrice);
        sidebar.Controls.Add(navAddProduct);
        sidebar.Controls.Add(_navOverview);
        sidebar.Controls.Add(sidebarHeader);
        sidebar.Controls.Add(footer);

        var mainArea = new Panel { Dock = DockStyle.Fill, BackColor = Theme.Surface };
        var topBar = new Panel { Dock = DockStyle.Top, Height = 78, BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle };
        var badge = new Label
        {
            Text = "صلاحية: البائع",
            BackColor = Theme.AmberContainer,
            ForeColor = Theme.OnAmberContainer,
            Font = Theme.LabelMd,
            Padding = new Padding(10, 5, 10, 5),
            AutoSize = true
        };
        topBar.Resize += (_, _) => badge.Location = new Point(topBar.ClientSize.Width - badge.Width - 24, 22);
        topBar.Controls.AddRange(new Control[] { _lblHeaderTitle, _lblHeaderSub, badge });

        mainArea.Controls.Add(_contentHost);
        mainArea.Controls.Add(topBar);

        Controls.Add(mainArea);
        Controls.Add(sidebar);
        ShowOverview();
    }

    private void SetActiveNav(Button activeBtn)
    {
        foreach (var btn in new[] { _navOverview, _navPrice, _navOrders, _navReturns })
        {
            bool active = btn == activeBtn;
            btn.BackColor = active ? Theme.AmberContainer : Theme.BrandCharcoal;
            btn.ForeColor = active ? Theme.OnAmberContainer : Theme.BrandSilver;
        }
    }

    private void ShowOverview()
    {
        SetActiveNav(_navOverview);
        _lblHeaderTitle.Text = "واجهة البائع";
        _lblHeaderSub.Text = "إدارة المنتجات والأسعار واستقبال الطلبات ومرتجعات المبيعات";
        _contentHost.Controls.Clear();

        var grid = new TableLayoutPanel { Dock = DockStyle.Top, Height = 460, ColumnCount = 2, RowCount = 2 };
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.RowStyles.Add(new RowStyle(SizeType.Percent, 50f));
        grid.RowStyles.Add(new RowStyle(SizeType.Percent, 50f));

        grid.Controls.Add(MakeCard("إضافة منتج", "الانتقال إلى فورم تعبئة بيانات المنتج الجديد وتحديد السعر والكمية.", "فتح فورم تعبئة المنتج", true, () =>
        {
            using var f = new AddProductForm();
            f.ShowDialog(this);
        }), 0, 0);
        grid.Controls.Add(MakeCard("تعديل سعر", "تحديث أسعار المنتجات المسجلة في المتجر.", "إدارة التسعير", false, ShowEditPrices), 1, 0);
        grid.Controls.Add(MakeCard("استقبال طلبات", "استعراض طلبات العملاء الواردة ومتابعة حالتها.", "عرض الطلبات الواردة", false, ShowOrders), 0, 1);
        grid.Controls.Add(MakeCard("عمل راجع مبيعات", "تسجيل وإدارة فواتير مرتجعات المبيعات.", "تسجيل راجع", false, ShowReturns), 1, 1);

        _contentHost.Controls.Add(grid);
    }

    private static Control MakeCard(string title, string desc, string btnText, bool primary, Action onClick)
    {
        var card = new Panel { Dock = DockStyle.Fill, Margin = new Padding(10), BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle, Padding = new Padding(20) };
        var lblTitle = new Label { Text = title, Font = Theme.TitleLg, AutoSize = true, Location = new Point(20, 20) };
        var lblDesc = new Label { Text = desc, Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, MaximumSize = new Size(360, 0), AutoSize = true, Location = new Point(20, 56) };
        var btn = primary ? Theme.CreatePrimaryButton(btnText, 190, 38) : Theme.CreateSecondaryButton(btnText, 160, 38);
        btn.Location = new Point(20, 145);
        btn.Click += (_, _) => onClick();
        card.Controls.AddRange(new Control[] { lblTitle, lblDesc, btn });
        return card;
    }

    private void ShowEditPrices()
    {
        SetActiveNav(_navPrice);
        _lblHeaderTitle.Text = "تعديل أسعار المنتجات";
        _lblHeaderSub.Text = "عدّل السعر في عمود السعر الجديد واضغط حفظ للتحديث الفوري";
        _contentHost.Controls.Clear();

        var grid = Theme.CreateStyledGrid();
        grid.Columns.Add(new DataGridViewTextBoxColumn { Name = "Sku", HeaderText = "رمز المنتج", ReadOnly = true });
        grid.Columns.Add(new DataGridViewTextBoxColumn { Name = "Name", HeaderText = "المنتج", ReadOnly = true });
        grid.Columns.Add(new DataGridViewTextBoxColumn { Name = "CurrentPrice", HeaderText = "السعر الحالي", ReadOnly = true });
        grid.Columns.Add(new DataGridViewTextBoxColumn { Name = "NewPrice", HeaderText = "السعر الجديد (ر.س)", ReadOnly = false });
        grid.Columns.Add(new DataGridViewButtonColumn { Name = "Save", HeaderText = "إجراء", Text = "تحديث السعر", UseColumnTextForButtonValue = true });

        foreach (var p in AppStore.Instance.Products)
        {
            grid.Rows.Add(p.Sku, p.Name, $"{p.Price:N2} ر.س", p.Price.ToString("0.00"));
        }

        grid.CellContentClick += (_, e) =>
        {
            if (e.RowIndex >= 0 && grid.Columns[e.ColumnIndex].Name == "Save")
            {
                var raw = grid.Rows[e.RowIndex].Cells["NewPrice"].Value?.ToString();
                if (decimal.TryParse(raw, out var next) && next > 0)
                {
                    AppStore.Instance.Products[e.RowIndex].Price = next;
                    grid.Rows[e.RowIndex].Cells["CurrentPrice"].Value = $"{next:N2} ر.س";
                    MessageBox.Show("تم تحديث السعر بنجاح.", "تحديث", MessageBoxButtons.OK, MessageBoxIcon.Information);
                }
            }
        };

        _contentHost.Controls.Add(grid);
    }

    private void ShowOrders()
    {
        SetActiveNav(_navOrders);
        _lblHeaderTitle.Text = "الطلبات الواردة";
        _lblHeaderSub.Text = "مراجعة طلبات العملاء الجديدة والموافقة على تجهيزها";
        _contentHost.Controls.Clear();

        var grid = Theme.CreateStyledGrid();
        grid.Columns.Add("Id", "رقم الطلب");
        grid.Columns.Add("Customer", "العميل");
        grid.Columns.Add("Count", "عدد الأصناف");
        grid.Columns.Add("Total", "الإجمالي");
        grid.Columns.Add("Status", "الحالة");
        grid.Columns.Add(new DataGridViewButtonColumn { Name = "Action", HeaderText = "الإجراء", Text = "قبول وتجهيز", UseColumnTextForButtonValue = true });

        foreach (var o in AppStore.Instance.Orders)
        {
            grid.Rows.Add(o.Id, o.CustomerName, $"{o.ItemsCount} أصناف", $"{o.Total:N0} ر.س", o.Status);
        }

        grid.CellContentClick += (_, e) =>
        {
            if (e.RowIndex >= 0 && grid.Columns[e.ColumnIndex].Name == "Action")
            {
                var ord = AppStore.Instance.Orders[e.RowIndex];
                ord.Status = ord.Status == "بانتظار التجهيز" ? "جاري التجهيز" : "تم التسليم";
                grid.Rows[e.RowIndex].Cells["Status"].Value = ord.Status;
            }
        };

        _contentHost.Controls.Add(grid);
    }

    private void ShowReturns()
    {
        SetActiveNav(_navReturns);
        _lblHeaderTitle.Text = "تسجيل راجع مبيعات";
        _lblHeaderSub.Text = "إدخال بيانات الفاتورة والمنتج المرتجع لإعادته إلى المخزون";
        _contentHost.Controls.Clear();

        var formCard = new Panel { Dock = DockStyle.Top, Height = 235, BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle, Padding = new Padding(20) };
        var lblInv = new Label { Text = "رقم الفاتورة", Font = Theme.LabelMd, AutoSize = true, Location = new Point(20, 14) };
        var txtInv = new TextBox { PlaceholderText = "INV-2026-884", Location = new Point(20, 38), Width = 240, BorderStyle = BorderStyle.FixedSingle };
        var lblProd = new Label { Text = "المنتج المرتجع", Font = Theme.LabelMd, AutoSize = true, Location = new Point(280, 14) };
        var txtProd = new TextBox { PlaceholderText = "قارئ باركود ثنائي الأبعاد USB", Location = new Point(280, 38), Width = 300, BorderStyle = BorderStyle.FixedSingle };
        var lblQty = new Label { Text = "الكمية", Font = Theme.LabelMd, AutoSize = true, Location = new Point(600, 14) };
        var txtQty = new TextBox { Text = "1", Location = new Point(600, 38), Width = 80, BorderStyle = BorderStyle.FixedSingle };
        var lblReason = new Label { Text = "سبب الإرجاع", Font = Theme.LabelMd, AutoSize = true, Location = new Point(20, 82) };
        var txtReason = new TextBox { PlaceholderText = "استبدال بموديل آخر", Location = new Point(20, 106), Width = 660, BorderStyle = BorderStyle.FixedSingle };
        var btnSave = Theme.CreatePrimaryButton("تأكيد راجع المبيعات", 180, 38);
        btnSave.Location = new Point(20, 158);

        var gridHost = new Panel { Dock = DockStyle.Fill, Padding = new Padding(0, 16, 0, 0) };
        var grid = Theme.CreateStyledGrid();
        grid.Columns.Add("Inv", "رقم الفاتورة");
        grid.Columns.Add("Prod", "المنتج");
        grid.Columns.Add("Qty", "الكمية");
        grid.Columns.Add("Reason", "السبب");
        grid.Columns.Add("Status", "الحالة");

        void BindReturns()
        {
            grid.Rows.Clear();
            foreach (var r in AppStore.Instance.Returns)
                grid.Rows.Add(r.InvoiceNumber, r.ProductName, r.Quantity, r.Reason, r.Status);
        }
        BindReturns();

        btnSave.Click += (_, _) =>
        {
            if (string.IsNullOrWhiteSpace(txtInv.Text) || string.IsNullOrWhiteSpace(txtProd.Text))
            {
                MessageBox.Show("يرجى إدخال رقم الفاتورة واسم المنتج.", "تنبيه", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            int.TryParse(txtQty.Text, out var qty);
            AppStore.Instance.Returns.Insert(0, new SalesReturn
            {
                Id = $"RET-{102 + AppStore.Instance.Returns.Count}",
                InvoiceNumber = txtInv.Text.Trim(),
                ProductName = txtProd.Text.Trim(),
                Quantity = Math.Max(1, qty),
                Reason = txtReason.Text.Trim(),
                Status = "معتمد بالمخزون"
            });
            txtInv.Clear();
            txtProd.Clear();
            txtReason.Clear();
            BindReturns();
            MessageBox.Show("تم تسجيل راجع المبيعات وتحديث المخزون بنجاح.", "نجاح", MessageBoxButtons.OK, MessageBoxIcon.Information);
        };

        formCard.Controls.AddRange(new Control[] { lblInv, txtInv, lblProd, txtProd, lblQty, txtQty, lblReason, txtReason, btnSave });
        gridHost.Controls.Add(grid);
        _contentHost.Controls.Add(gridHost);
        _contentHost.Controls.Add(formCard);
    }
}
