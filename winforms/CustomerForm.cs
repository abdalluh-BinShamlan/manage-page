using System;
using System.Drawing;
using System.Linq;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

public class CustomerForm : Form
{
    private readonly Panel _contentHost = new() { Dock = DockStyle.Fill, Padding = new Padding(24), BackColor = Theme.Surface };
    private readonly Label _lblHeaderTitle = new() { Font = Theme.HeadlineMd, ForeColor = Theme.TextPrimary, AutoSize = true, Location = new Point(24, 14) };
    private readonly Label _lblHeaderSub = new() { Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(24, 44) };
    private Button _navOverview = null!;
    private Button _navBrowse = null!;
    private Button _navCart = null!;
    private Button _navAccount = null!;
    private Button _navReturn = null!;

    public bool LoggedOut { get; private set; }

    public CustomerForm()
    {
        Theme.ConfigureRtlForm(this, "واجهة العميل — Bridge Junction");

        var sidebar = new Panel { Dock = DockStyle.Left, Width = 250, BackColor = Theme.BrandCharcoal };
        var sidebarHeader = Theme.BuildSidebarHeader("بوابة العميل");
        _navOverview = Theme.CreateSidebarNavButton("الرئيسية", true);
        _navBrowse = Theme.CreateSidebarNavButton("تصفح وإضافة منتج", false);
        _navCart = Theme.CreateSidebarNavButton("الاطلاع على السلة", false);
        _navAccount = Theme.CreateSidebarNavButton("الاطلاع على الحساب", false);
        _navReturn = Theme.CreateSidebarNavButton("طلب استرجاع منتج", false);

        _navOverview.Click += (_, _) => ShowOverview();
        _navBrowse.Click += (_, _) => ShowBrowse();
        _navCart.Click += (_, _) => ShowCart();
        _navAccount.Click += (_, _) => ShowAccount();
        _navReturn.Click += (_, _) => ShowReturnRequest();

        var footer = new Panel { Dock = DockStyle.Bottom, Height = 68, BackColor = Theme.BrandCharcoal, Padding = new Padding(14) };
        var lblUser = new Label { Text = AppStore.Instance.CurrentUserName, ForeColor = Color.White, Font = Theme.LabelMd, AutoSize = true, Location = new Point(14, 14) };
        var lblRole = new Label { Text = "حساب عميل", ForeColor = Theme.BrandSilver, Font = new Font("Segoe UI", 8.5f), AutoSize = true, Location = new Point(14, 36) };
        var btnLogout = Theme.CreateSecondaryButton("خروج", 64, 30);
        btnLogout.Location = new Point(168, 18);
        btnLogout.Click += (_, _) => { LoggedOut = true; Close(); };
        footer.Controls.AddRange(new Control[] { lblUser, lblRole, btnLogout });

        sidebar.Controls.Add(_navReturn);
        sidebar.Controls.Add(_navAccount);
        sidebar.Controls.Add(_navCart);
        sidebar.Controls.Add(_navBrowse);
        sidebar.Controls.Add(_navOverview);
        sidebar.Controls.Add(sidebarHeader);
        sidebar.Controls.Add(footer);

        var mainArea = new Panel { Dock = DockStyle.Fill, BackColor = Theme.Surface };
        var topBar = new Panel { Dock = DockStyle.Top, Height = 78, BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle };
        var badge = new Label
        {
            Text = "صلاحية: العميل",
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
        foreach (var btn in new[] { _navOverview, _navBrowse, _navCart, _navAccount, _navReturn })
        {
            bool active = btn == activeBtn;
            btn.BackColor = active ? Theme.AmberContainer : Theme.BrandCharcoal;
            btn.ForeColor = active ? Theme.OnAmberContainer : Theme.BrandSilver;
        }
    }

    private void ShowOverview()
    {
        SetActiveNav(_navOverview);
        _lblHeaderTitle.Text = "واجهة العميل";
        _lblHeaderSub.Text = "تصفح المنتجات، متابعة السلة، مراجعة الحساب، وطلب الاسترجاع";
        _contentHost.Controls.Clear();

        var grid = new TableLayoutPanel { Dock = DockStyle.Top, Height = 460, ColumnCount = 2, RowCount = 2 };
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.RowStyles.Add(new RowStyle(SizeType.Percent, 50f));
        grid.RowStyles.Add(new RowStyle(SizeType.Percent, 50f));

        grid.Controls.Add(MakeCard("تصفح وإضافة منتج", "استعراض المنتجات المتوفرة وإضافتها إلى سلة المشتريات.", "تصفح المتجر", ShowBrowse), 0, 0);
        grid.Controls.Add(MakeCard("الاطلاع على السلة", $"مراجعة المنتجات المضافة وإتمام الطلب ({AppStore.Instance.Cart.Sum(c => c.Quantity)} منتجات).", "عرض السلة", ShowCart), 1, 0);
        grid.Controls.Add(MakeCard("الاطلاع على الحساب اللي عليه", "متابعة كشف الحساب والمبالغ المستحقة والفواتير.", "كشف الحساب", ShowAccount), 0, 1);
        grid.Controls.Add(MakeCard("طلب استرجاع منتج", "تقديم ومتابعة طلبات استرجاع المنتجات المشتراة.", "تقديم طلب استرجاع", ShowReturnRequest), 1, 1);

        _contentHost.Controls.Add(grid);
    }

    private static Control MakeCard(string title, string desc, string btnText, Action onClick)
    {
        var card = new Panel { Dock = DockStyle.Fill, Margin = new Padding(10), BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle, Padding = new Padding(20) };
        var lblTitle = new Label { Text = title, Font = Theme.TitleLg, AutoSize = true, Location = new Point(20, 20) };
        var lblDesc = new Label { Text = desc, Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, MaximumSize = new Size(360, 0), AutoSize = true, Location = new Point(20, 56) };
        var btn = Theme.CreateSecondaryButton(btnText, 160, 38);
        btn.Location = new Point(20, 145);
        btn.Click += (_, _) => onClick();
        card.Controls.AddRange(new Control[] { lblTitle, lblDesc, btn });
        return card;
    }

    private void ShowBrowse()
    {
        SetActiveNav(_navBrowse);
        _lblHeaderTitle.Text = "تصفح وإضافة منتج";
        _lblHeaderSub.Text = "استعراض المنتجات المتوفرة وإضافتها إلى سلة المشتريات";
        _contentHost.Controls.Clear();

        var flow = new FlowLayoutPanel { Dock = DockStyle.Fill, AutoScroll = true, WrapContents = true };
        foreach (var p in AppStore.Instance.Products)
        {
            var card = new Panel { Size = new Size(280, 210), Margin = new Padding(10), BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle, Padding = new Padding(16) };
            var sku = new Label { Text = p.Sku, Font = Theme.MonoMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(16, 14) };
            var name = new Label { Text = p.Name, Font = Theme.TitleLg, MaximumSize = new Size(246, 0), AutoSize = true, Location = new Point(16, 40) };
            var desc = new Label { Text = p.Description, Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, MaximumSize = new Size(246, 0), AutoSize = true, Location = new Point(16, 88) };
            var price = new Label { Text = $"{p.Price:N0} ر.س", Font = Theme.TitleLg, AutoSize = true, Location = new Point(16, 156) };
            var btn = Theme.CreatePrimaryButton(p.Stock == 0 ? "نفذ" : "إضافة للسلة", 120, 34);
            btn.Enabled = p.Stock > 0;
            btn.Location = new Point(140, 152);
            btn.Click += (_, _) =>
            {
                AppStore.Instance.AddToCart(p);
                btn.Text = "تمت الإضافة";
            };
            card.Controls.AddRange(new Control[] { sku, name, desc, price, btn });
            flow.Controls.Add(card);
        }
        _contentHost.Controls.Add(flow);
    }

    private void ShowCart()
    {
        SetActiveNav(_navCart);
        _lblHeaderTitle.Text = "الاطلاع على السلة";
        _lblHeaderSub.Text = "مراجعة المنتجات المضافة وإتمام الطلب";
        _contentHost.Controls.Clear();

        var grid = Theme.CreateStyledGrid();
        grid.Columns.Add("Name", "المنتج");
        grid.Columns.Add("Qty", "الكمية");
        grid.Columns.Add("Price", "سعر الوحدة");
        grid.Columns.Add("Total", "الإجمالي");

        foreach (var item in AppStore.Instance.Cart)
        {
            grid.Rows.Add(item.Product.Name, item.Quantity, $"{item.Product.Price:N0} ر.س", $"{item.LineTotal:N0} ر.س");
        }

        decimal subtotal = AppStore.Instance.Cart.Sum(c => c.LineTotal);
        decimal vat = Math.Round(subtotal * 0.15m, 0);
        decimal total = subtotal + vat;

        var summaryPanel = new Panel { Dock = DockStyle.Bottom, Height = 90, BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle, Padding = new Padding(20) };
        var lblSum = new Label
        {
            Text = $"المجموع الفرعي: {subtotal:N0} ر.س   |   الضريبة (15%): {vat:N0} ر.س   |   الإجمالي: {total:N0} ر.س",
            Font = Theme.TitleLg,
            AutoSize = true,
            Location = new Point(20, 28)
        };
        var btnCheckout = Theme.CreatePrimaryButton("إتمام الطلب", 160, 40);
        btnCheckout.Enabled = AppStore.Instance.Cart.Count > 0;
        summaryPanel.Resize += (_, _) => btnCheckout.Location = new Point(Math.Max(20, summaryPanel.ClientSize.Width - btnCheckout.Width - 20), 22);
        btnCheckout.Click += (_, _) =>
        {
            var created = AppStore.Instance.CheckoutCart();
            if (created != null)
            {
                MessageBox.Show($"تم إرسال الطلب ({created.Id}) بنجاح وإصدار الفاتورة.", "نجاح", MessageBoxButtons.OK, MessageBoxIcon.Information);
                ShowAccount();
            }
        };
        summaryPanel.Controls.AddRange(new Control[] { lblSum, btnCheckout });

        _contentHost.Controls.Add(grid);
        _contentHost.Controls.Add(summaryPanel);
    }

    private void ShowAccount()
    {
        SetActiveNav(_navAccount);
        _lblHeaderTitle.Text = "الاطلاع على الحساب اللي عليه";
        _lblHeaderSub.Text = "متابعة كشف الحساب والمبالغ المستحقة والفواتير";
        _contentHost.Controls.Clear();

        decimal due = AppStore.Instance.Invoices.Where(i => !i.IsPaid).Sum(i => i.Amount);
        decimal credit = Math.Max(0, AppStore.Instance.CreditLimitTotal - due);

        var kpiRow = new TableLayoutPanel { Dock = DockStyle.Top, Height = 100, ColumnCount = 3, RowCount = 1 };
        kpiRow.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.3f));
        kpiRow.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.3f));
        kpiRow.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.4f));
        kpiRow.Controls.Add(MakeKpi("المبلغ المستحق عليك", $"{due:N0} ر.س", Theme.Danger), 0, 0);
        kpiRow.Controls.Add(MakeKpi("الحد الائتماني المتاح", $"{credit:N0} ر.س", Theme.Success), 1, 0);
        kpiRow.Controls.Add(MakeKpi("آخر دفعة مسددة", $"{AppStore.Instance.LastPaymentAmount:N0} ر.س", Theme.TextPrimary), 2, 0);

        var gridHost = new Panel { Dock = DockStyle.Fill, Padding = new Padding(0, 16, 0, 0) };
        var grid = Theme.CreateStyledGrid();
        grid.Columns.Add("Id", "رقم الفاتورة");
        grid.Columns.Add("Date", "التاريخ");
        grid.Columns.Add("Amount", "المبلغ");
        grid.Columns.Add("Status", "الحالة");
        grid.Columns.Add(new DataGridViewButtonColumn { Name = "Pay", HeaderText = "إجراء", Text = "سداد الفاتورة", UseColumnTextForButtonValue = true });

        foreach (var inv in AppStore.Instance.Invoices)
        {
            grid.Rows.Add(inv.Id, inv.Date, $"{inv.Amount:N0} ر.س", inv.StatusLabel);
        }

        grid.CellContentClick += (_, e) =>
        {
            if (e.RowIndex >= 0 && grid.Columns[e.ColumnIndex].Name == "Pay")
            {
                var inv = AppStore.Instance.Invoices[e.RowIndex];
                if (!inv.IsPaid)
                {
                    AppStore.Instance.PayInvoice(inv);
                    ShowAccount();
                }
            }
        };

        gridHost.Controls.Add(grid);
        _contentHost.Controls.Add(gridHost);
        _contentHost.Controls.Add(kpiRow);
    }

    private static Control MakeKpi(string label, string val, Color valColor)
    {
        var p = new Panel { Dock = DockStyle.Fill, Margin = new Padding(6), BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle, Padding = new Padding(14) };
        p.Controls.Add(new Label { Text = label, Font = Theme.LabelMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(14, 12) });
        p.Controls.Add(new Label { Text = val, Font = Theme.HeadlineMd, ForeColor = valColor, AutoSize = true, Location = new Point(14, 42) });
        return p;
    }

    private void ShowReturnRequest()
    {
        SetActiveNav(_navReturn);
        _lblHeaderTitle.Text = "طلب استرجاع منتج";
        _lblHeaderSub.Text = "حدد رقم الطلب والمنتج المراد إرجاعه مع توضيح السبب";
        _contentHost.Controls.Clear();

        var card = new Panel { Size = new Size(680, 360), BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle, Padding = new Padding(24) };
        var lblInv = new Label { Text = "رقم الطلب / الفاتورة", Font = Theme.LabelMd, AutoSize = true, Location = new Point(24, 18) };
        var txtInv = new TextBox { PlaceholderText = "INV-2026-884", Location = new Point(24, 42), Width = 300, BorderStyle = BorderStyle.FixedSingle };
        var lblProd = new Label { Text = "اسم المنتج", Font = Theme.LabelMd, AutoSize = true, Location = new Point(348, 18) };
        var txtProd = new TextBox { PlaceholderText = "طابعة باركود حرارية لاسلكية", Location = new Point(348, 42), Width = 300, BorderStyle = BorderStyle.FixedSingle };
        var lblReason = new Label { Text = "سبب طلب الاسترجاع", Font = Theme.LabelMd, AutoSize = true, Location = new Point(24, 88) };
        var txtReason = new TextBox { PlaceholderText = "اذكر سبب الاسترجاع...", Location = new Point(24, 112), Size = new Size(624, 115), Multiline = true, BorderStyle = BorderStyle.FixedSingle };
        var btnSend = Theme.CreatePrimaryButton("إرسال طلب الاسترجاع", 180, 40);
        btnSend.Location = new Point(24, 250);

        btnSend.Click += (_, _) =>
        {
            if (string.IsNullOrWhiteSpace(txtInv.Text) || string.IsNullOrWhiteSpace(txtProd.Text) || string.IsNullOrWhiteSpace(txtReason.Text))
            {
                MessageBox.Show("يرجى تعبئة جميع الحقول.", "تنبيه", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            AppStore.Instance.Returns.Insert(0, new SalesReturn
            {
                Id = $"RET-{102 + AppStore.Instance.Returns.Count}",
                InvoiceNumber = txtInv.Text.Trim(),
                ProductName = txtProd.Text.Trim(),
                Quantity = 1,
                Reason = txtReason.Text.Trim(),
                Status = "بانتظار مراجعة البائع"
            });
            txtInv.Clear();
            txtProd.Clear();
            txtReason.Clear();
            MessageBox.Show("تم إرسال طلب استرجاع المنتج بنجاح، وسيتم مراجعته من قبل البائع.", "تم الإرسال", MessageBoxButtons.OK, MessageBoxIcon.Information);
        };

        card.Controls.AddRange(new Control[] { lblInv, txtInv, lblProd, txtProd, lblReason, txtReason, btnSend });
        _contentHost.Controls.Add(card);
    }
}
