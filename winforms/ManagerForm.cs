using System;
using System.Drawing;
using System.Linq;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

public class ManagerForm : Form
{
    private readonly Panel _contentHost = new() { Dock = DockStyle.Fill, Padding = new Padding(24), BackColor = Theme.Surface };
    private readonly Label _lblHeaderTitle = new() { Font = Theme.HeadlineMd, ForeColor = Theme.TextPrimary, AutoSize = true, Location = new Point(24, 14) };
    private readonly Label _lblHeaderSub = new() { Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(24, 44) };
    private Button _navOverview = null!;
    private Button _navReports = null!;
    private Button _navInventory = null!;

    public bool LoggedOut { get; private set; }

    public ManagerForm()
    {
        Theme.ConfigureRtlForm(this, "واجهة المدير — Bridge Junction");

        var sidebar = new Panel
        {
            Dock = DockStyle.Left,
            Width = 250,
            BackColor = Theme.BrandCharcoal
        };

        var sidebarHeader = Theme.BuildSidebarHeader("لوحة المدير");
        _navOverview = Theme.CreateSidebarNavButton("الرئيسية", true);
        var navAddCustomer = Theme.CreateSidebarNavButton("إضافة عملاء", false);
        var navAddSeller = Theme.CreateSidebarNavButton("إضافة بائعين", false);
        _navReports = Theme.CreateSidebarNavButton("الاطلاع على تقارير", false);
        _navInventory = Theme.CreateSidebarNavButton("مراقبة المخزون المتبقي", false);

        _navOverview.Click += (_, _) => ShowOverview();
        navAddCustomer.Click += (_, _) => { using var f = new AddCustomerForm(); f.ShowDialog(this); ShowOverview(); };
        navAddSeller.Click += (_, _) => { using var f = new AddSellerForm(); f.ShowDialog(this); ShowOverview(); };
        _navReports.Click += (_, _) => ShowReports();
        _navInventory.Click += (_, _) => ShowInventory();

        var footer = new Panel { Dock = DockStyle.Bottom, Height = 68, BackColor = Theme.BrandCharcoal, Padding = new Padding(14) };
        var lblUser = new Label { Text = AppStore.Instance.CurrentUserName, ForeColor = Color.White, Font = Theme.LabelMd, AutoSize = true, Location = new Point(14, 14) };
        var lblRole = new Label { Text = "المدير العام", ForeColor = Theme.BrandSilver, Font = new Font("Segoe UI", 8.5f), AutoSize = true, Location = new Point(14, 36) };
        var btnLogout = Theme.CreateSecondaryButton("خروج", 64, 30);
        btnLogout.Location = new Point(168, 18);
        btnLogout.Click += (_, _) => { LoggedOut = true; Close(); };
        footer.Controls.AddRange(new Control[] { lblUser, lblRole, btnLogout });

        // Note: Dock.Top stacks in reverse order of addition
        sidebar.Controls.Add(_navInventory);
        sidebar.Controls.Add(_navReports);
        sidebar.Controls.Add(navAddSeller);
        sidebar.Controls.Add(navAddCustomer);
        sidebar.Controls.Add(_navOverview);
        sidebar.Controls.Add(sidebarHeader);
        sidebar.Controls.Add(footer);

        var mainArea = new Panel { Dock = DockStyle.Fill, BackColor = Theme.Surface };
        var topBar = new Panel { Dock = DockStyle.Top, Height = 78, BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle };
        var badge = new Label
        {
            Text = "صلاحية: المدير",
            BackColor = Theme.AmberContainer,
            ForeColor = Theme.OnAmberContainer,
            Font = Theme.LabelMd,
            Padding = new Padding(10, 5, 10, 5),
            AutoSize = true,
            Anchor = AnchorStyles.Top | AnchorStyles.Right,
            Location = new Point(topBar.Width - 130, 22)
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
        foreach (var btn in new[] { _navOverview, _navReports, _navInventory })
        {
            bool active = btn == activeBtn;
            btn.BackColor = active ? Theme.AmberContainer : Theme.BrandCharcoal;
            btn.ForeColor = active ? Theme.OnAmberContainer : Theme.BrandSilver;
        }
    }

    private void ShowOverview()
    {
        SetActiveNav(_navOverview);
        _lblHeaderTitle.Text = "واجهة المدير";
        _lblHeaderSub.Text = "إدارة العملاء والبائعين ومتابعة التقارير والمخزون";
        _contentHost.Controls.Clear();

        var grid = new TableLayoutPanel
        {
            Dock = DockStyle.Top,
            Height = 460,
            ColumnCount = 2,
            RowCount = 2
        };
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.RowStyles.Add(new RowStyle(SizeType.Percent, 50f));
        grid.RowStyles.Add(new RowStyle(SizeType.Percent, 50f));

        grid.Controls.Add(MakeModuleCard("إضافة عملاء", "فتح نموذج تعبئة بيانات العميل الجديد وتسجيل معلومات التواصل والحد الائتماني.", "فتح فورم تعبئة العميل", true, () =>
        {
            using var f = new AddCustomerForm();
            f.ShowDialog(this);
        }), 0, 0);

        grid.Controls.Add(MakeModuleCard("إضافة بائعين", "فتح نموذج تعبئة بيانات البائع الجديد وتحديد القسم ونسبة العمولة.", "فتح فورم تعبئة البائع", true, () =>
        {
            using var f = new AddSellerForm();
            f.ShowDialog(this);
        }), 1, 0);

        grid.Controls.Add(MakeModuleCard("الاطلاع على تقارير", "عرض واجهة تقارير الأداء والمبيعات الدورية وتفاصيل عمولات البائعين.", "عرض التقارير", false, ShowReports), 0, 1);
        grid.Controls.Add(MakeModuleCard("مراقبة المخزون المتبقي", "عرض واجهة متابعة الكميات المتوفرة في المستودعات وتنبيهات النفاد.", "متابعة المخزون", false, ShowInventory), 1, 1);

        _contentHost.Controls.Add(grid);
    }

    private static Control MakeModuleCard(string title, string desc, string btnText, bool primary, Action onClick)
    {
        var card = new Panel
        {
            Dock = DockStyle.Fill,
            Margin = new Padding(10),
            BackColor = Theme.CardBg,
            BorderStyle = BorderStyle.FixedSingle,
            Padding = new Padding(20)
        };
        var lblTitle = new Label { Text = title, Font = Theme.TitleLg, ForeColor = Theme.TextPrimary, AutoSize = true, Location = new Point(20, 20) };
        var lblDesc = new Label { Text = desc, Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, MaximumSize = new Size(360, 0), AutoSize = true, Location = new Point(20, 56) };
        var btn = primary ? Theme.CreatePrimaryButton(btnText, 190, 38) : Theme.CreateSecondaryButton(btnText, 160, 38);
        btn.Location = new Point(20, 145);
        btn.Click += (_, _) => onClick();
        card.Controls.AddRange(new Control[] { lblTitle, lblDesc, btn });
        return card;
    }

    private void ShowReports()
    {
        SetActiveNav(_navReports);
        _lblHeaderTitle.Text = "الاطلاع على تقارير";
        _lblHeaderSub.Text = "مؤشرات الأداء المالي وتقرير مبيعات البائعين";
        _contentHost.Controls.Clear();

        decimal totalSales = AppStore.Instance.Sellers.Sum(s => s.TotalSales);
        int totalOrders = AppStore.Instance.Sellers.Sum(s => s.OrdersCount);
        decimal netProfit = Math.Round(totalSales * 0.262m, 0);

        var kpiRow = new TableLayoutPanel { Dock = DockStyle.Top, Height = 110, ColumnCount = 4, RowCount = 1 };
        for (int i = 0; i < 4; i++) kpiRow.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 25f));
        kpiRow.Controls.Add(MakeKpiCard("إجمالي المبيعات الشهرية", $"{totalSales:N0} ر.س", Theme.Success), 0, 0);
        kpiRow.Controls.Add(MakeKpiCard("الطلبات المكتملة", $"{totalOrders} طلب", Theme.TextPrimary), 1, 0);
        kpiRow.Controls.Add(MakeKpiCard("صافي الأرباح", $"{netProfit:N0} ر.س", Theme.Success), 2, 0);
        kpiRow.Controls.Add(MakeKpiCard("طلبات الاسترجاع", $"{AppStore.Instance.Returns.Count}", Theme.SecondaryText), 3, 0);

        var gridHost = new Panel { Dock = DockStyle.Fill, Padding = new Padding(0, 16, 0, 0) };
        var grid = Theme.CreateStyledGrid();
        grid.Columns.Add("Name", "البائع");
        grid.Columns.Add("Dept", "القسم");
        grid.Columns.Add("Orders", "عدد الطلبات");
        grid.Columns.Add("Sales", "إجمالي المبيعات");
        grid.Columns.Add("Commission", "العمولة المستحقة");

        foreach (var s in AppStore.Instance.Sellers)
        {
            var comm = Math.Round(s.TotalSales * s.CommissionRate / 100m, 0);
            grid.Rows.Add(s.FullName, s.Department, s.OrdersCount, $"{s.TotalSales:N0} ر.س", $"{comm:N0} ر.س");
        }
        gridHost.Controls.Add(grid);

        _contentHost.Controls.Add(gridHost);
        _contentHost.Controls.Add(kpiRow);
    }

    private static Control MakeKpiCard(string label, string value, Color valueColor)
    {
        var p = new Panel { Dock = DockStyle.Fill, Margin = new Padding(6), BackColor = Theme.CardBg, BorderStyle = BorderStyle.FixedSingle, Padding = new Padding(14) };
        var l1 = new Label { Text = label, Font = Theme.LabelMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(14, 14) };
        var l2 = new Label { Text = value, Font = Theme.HeadlineMd, ForeColor = valueColor, AutoSize = true, Location = new Point(14, 46) };
        p.Controls.AddRange(new Control[] { l1, l2 });
        return p;
    }

    private void ShowInventory()
    {
        SetActiveNav(_navInventory);
        _lblHeaderTitle.Text = "مراقبة المخزون المتبقي";
        _lblHeaderSub.Text = "متابعة الكميات المتوفرة وتنبيهات انخفاض المخزون";
        _contentHost.Controls.Clear();

        var grid = Theme.CreateStyledGrid();
        grid.Columns.Add("Sku", "رمز المنتج");
        grid.Columns.Add("Name", "اسم المنتج");
        grid.Columns.Add("Cat", "التصنيف");
        grid.Columns.Add("Qty", "الكمية المتبقية");
        grid.Columns.Add("Status", "الحالة");

        foreach (var p in AppStore.Instance.Products)
        {
            grid.Rows.Add(p.Sku, p.Name, p.Category, $"{p.Stock} {p.Unit}", p.StockStatusLabel);
        }
        _contentHost.Controls.Add(grid);
    }
}
