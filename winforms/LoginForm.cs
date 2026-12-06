using System;
using System.Drawing;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

public class LoginForm : Form
{
    private UserRole _selectedRole = UserRole.Manager;
    private readonly Button _btnCustomer;
    private readonly Button _btnSeller;
    private readonly Button _btnManager;
    private readonly TextBox _txtEmail;
    private readonly TextBox _txtPassword;
    private readonly Button _btnTogglePass;
    private readonly Button _btnSubmit;

    public UserRole AuthenticatedRole { get; private set; } = UserRole.Manager;
    public bool LoginSucceeded { get; private set; }

    public LoginForm()
    {
        Theme.ConfigureRtlForm(this, "تسجيل الدخول — Bridge Junction", 1120, 700);
        this.MaximizeBox = true;

        var layout = new TableLayoutPanel
        {
            Dock = DockStyle.Fill,
            ColumnCount = 2,
            RowCount = 1,
            BackColor = Theme.Surface
        };
        layout.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 42f));
        layout.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 58f));
        layout.RowStyles.Add(new RowStyle(SizeType.Percent, 100f));

        // Right Brand Panel (RTL col 0)
        var brandPanel = new Panel
        {
            Dock = DockStyle.Fill,
            BackColor = Theme.BrandCharcoal,
            Padding = new Padding(36)
        };

        var lblBrand = new Label
        {
            Text = "Bridge Junction",
            ForeColor = Color.White,
            Font = Theme.TitleLg,
            AutoSize = true,
            Location = new Point(36, 36)
        };
        var lblBrandSub = new Label
        {
            Text = "منصة إدارة المبيعات والعمليات",
            ForeColor = Theme.BrandSilver,
            Font = Theme.BodyMd,
            AutoSize = true,
            Location = new Point(36, 66)
        };

        var lblHero = new Label
        {
            Text = "بوابة الدخول الموحدة\nلإدارة متجرك",
            ForeColor = Color.White,
            Font = Theme.DisplayLg,
            AutoSize = true,
            Location = new Point(36, 200)
        };
        var lblHeroDesc = new Label
        {
            Text = "اختر نوع حسابك للوصول المباشر إلى صلاحيات المدير أو البائع أو العميل\nفي بيئة عمل متكاملة وسريعة.",
            ForeColor = Theme.BrandSilver,
            Font = Theme.BodyMd,
            MaximumSize = new Size(380, 0),
            AutoSize = true,
            Location = new Point(36, 290)
        };

        var footerBar = new TableLayoutPanel
        {
            Dock = DockStyle.Bottom,
            Height = 76,
            ColumnCount = 3,
            RowCount = 1,
            BackColor = Theme.BrandCharcoal
        };
        footerBar.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.3f));
        footerBar.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.3f));
        footerBar.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.4f));

        footerBar.Controls.Add(MakeBrandStat("المدير", "العملاء والتقارير والمخزون"), 0, 0);
        footerBar.Controls.Add(MakeBrandStat("البائع", "المنتجات والطلبات والأسعار"), 1, 0);
        footerBar.Controls.Add(MakeBrandStat("العميل", "التصفح والسلة والحساب"), 2, 0);

        brandPanel.Controls.Add(lblBrand);
        brandPanel.Controls.Add(lblBrandSub);
        brandPanel.Controls.Add(lblHero);
        brandPanel.Controls.Add(lblHeroDesc);
        brandPanel.Controls.Add(footerBar);

        // Left Auth Area (RTL col 1)
        var authHost = new Panel
        {
            Dock = DockStyle.Fill,
            BackColor = Theme.Surface
        };

        var card = new Panel
        {
            Size = new Size(440, 480),
            BackColor = Theme.CardBg,
            BorderStyle = BorderStyle.FixedSingle,
            Padding = new Padding(28)
        };
        authHost.Resize += (_, _) =>
        {
            card.Location = new Point(
                Math.Max(20, (authHost.ClientSize.Width - card.Width) / 2),
                Math.Max(20, (authHost.ClientSize.Height - card.Height) / 2)
            );
        };

        var lblTitle = new Label
        {
            Text = "تسجيل الدخول",
            Font = Theme.HeadlineMd,
            ForeColor = Theme.TextPrimary,
            AutoSize = true,
            Location = new Point(28, 24)
        };
        var lblSubtitle = new Label
        {
            Text = "حدد نوع المستخدم ثم أدخل بيانات الدخول للمتابعة",
            Font = Theme.BodyMd,
            ForeColor = Theme.TextSecondary,
            AutoSize = true,
            Location = new Point(28, 58)
        };
        var lblRoleTitle = new Label
        {
            Text = "نوع المستخدم",
            Font = Theme.LabelMd,
            ForeColor = Theme.TextPrimary,
            AutoSize = true,
            Location = new Point(28, 102)
        };

        var roleGrid = new TableLayoutPanel
        {
            Location = new Point(28, 128),
            Size = new Size(382, 64),
            ColumnCount = 3,
            RowCount = 1
        };
        roleGrid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.3f));
        roleGrid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.3f));
        roleGrid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 33.4f));

        _btnCustomer = MakeRoleButton("عميل");
        _btnSeller = MakeRoleButton("بائع");
        _btnManager = MakeRoleButton("مدير");

        _btnCustomer.Click += (_, _) => SelectRole(UserRole.Customer);
        _btnSeller.Click += (_, _) => SelectRole(UserRole.Seller);
        _btnManager.Click += (_, _) => SelectRole(UserRole.Manager);

        roleGrid.Controls.Add(_btnCustomer, 0, 0);
        roleGrid.Controls.Add(_btnSeller, 1, 0);
        roleGrid.Controls.Add(_btnManager, 2, 0);

        var lblEmail = new Label
        {
            Text = "البريد الإلكتروني أو اسم المستخدم",
            Font = Theme.LabelMd,
            AutoSize = true,
            Location = new Point(28, 210)
        };
        _txtEmail = new TextBox
        {
            Location = new Point(28, 234),
            Size = new Size(382, 30),
            Font = Theme.BodyMd,
            BorderStyle = BorderStyle.FixedSingle
        };

        var lblPass = new Label
        {
            Text = "كلمة المرور",
            Font = Theme.LabelMd,
            AutoSize = true,
            Location = new Point(28, 278)
        };
        _txtPassword = new TextBox
        {
            Location = new Point(98, 302),
            Size = new Size(312, 30),
            Font = Theme.BodyMd,
            UseSystemPasswordChar = true,
            Text = "12345678",
            BorderStyle = BorderStyle.FixedSingle
        };
        _btnTogglePass = Theme.CreateSecondaryButton("إظهار", 64, 28);
        _btnTogglePass.Location = new Point(28, 302);
        _btnTogglePass.Click += (_, _) =>
        {
            _txtPassword.UseSystemPasswordChar = !_txtPassword.UseSystemPasswordChar;
            _btnTogglePass.Text = _txtPassword.UseSystemPasswordChar ? "إظهار" : "إخفاء";
        };

        var chkRemember = new CheckBox
        {
            Text = "تذكرني",
            Checked = true,
            AutoSize = true,
            Location = new Point(28, 348),
            Font = Theme.BodyMd,
            ForeColor = Theme.TextSecondary
        };

        _btnSubmit = Theme.CreatePrimaryButton("دخول إلى حساب المدير", 382, 44);
        _btnSubmit.Location = new Point(28, 396);
        _btnSubmit.Click += (_, _) =>
        {
            if (string.IsNullOrWhiteSpace(_txtEmail.Text))
            {
                MessageBox.Show("يرجى إدخال البريد الإلكتروني أو اسم المستخدم.", "تنبيه", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            AppStore.Instance.Login(_selectedRole, _txtEmail.Text);
            AuthenticatedRole = _selectedRole;
            LoginSucceeded = true;
            DialogResult = DialogResult.OK;
            Close();
        };

        card.Controls.AddRange(new Control[]
        {
            lblTitle, lblSubtitle, lblRoleTitle, roleGrid,
            lblEmail, _txtEmail, lblPass, _txtPassword, _btnTogglePass,
            chkRemember, _btnSubmit
        });

        authHost.Controls.Add(card);
        layout.Controls.Add(brandPanel, 0, 0);
        layout.Controls.Add(authHost, 1, 0);
        Controls.Add(layout);

        SelectRole(UserRole.Manager);
    }

    private static Control MakeBrandStat(string title, string desc)
    {
        var p = new Panel { Dock = DockStyle.Fill, BackColor = Theme.BrandCharcoal };
        var l1 = new Label { Text = title, ForeColor = Theme.BrandAmber, Font = Theme.LabelMd, AutoSize = true, Location = new Point(4, 6) };
        var l2 = new Label { Text = desc, ForeColor = Theme.BrandSilver, Font = new Font("Segoe UI", 8.5f), AutoSize = true, Location = new Point(4, 28) };
        p.Controls.Add(l1);
        p.Controls.Add(l2);
        return p;
    }

    private static Button MakeRoleButton(string text)
    {
        var btn = new Button
        {
            Text = text,
            Dock = DockStyle.Fill,
            Margin = new Padding(4),
            FlatStyle = FlatStyle.Flat,
            Font = Theme.LabelMd,
            Cursor = Cursors.Hand
        };
        return btn;
    }

    private void SelectRole(UserRole role)
    {
        _selectedRole = role;
        StyleRoleBtn(_btnCustomer, role == UserRole.Customer);
        StyleRoleBtn(_btnSeller, role == UserRole.Seller);
        StyleRoleBtn(_btnManager, role == UserRole.Manager);

        (_txtEmail.Text, _btnSubmit.Text) = role switch
        {
            UserRole.Customer => ("customer@bridgejunction.sa", "دخول إلى حساب العميل"),
            UserRole.Seller => ("seller@bridgejunction.sa", "دخول إلى حساب البائع"),
            _ => ("manager@bridgejunction.sa", "دخول إلى حساب المدير")
        };
    }

    private static void StyleRoleBtn(Button btn, bool selected)
    {
        btn.BackColor = selected ? Theme.AmberContainer : Theme.SurfaceLow;
        btn.ForeColor = selected ? Theme.OnAmberContainer : Theme.TextSecondary;
        btn.FlatAppearance.BorderColor = selected ? Theme.PrimaryButton : Theme.Border;
        btn.FlatAppearance.BorderSize = selected ? 2 : 1;
    }
}
