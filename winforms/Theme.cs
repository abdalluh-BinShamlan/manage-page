using System.Drawing;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

public static class Theme
{
    public static readonly Color BrandCharcoal = ColorTranslator.FromHtml("#262A2C");
    public static readonly Color BrandAmber = ColorTranslator.FromHtml("#F5A623");
    public static readonly Color AmberContainer = ColorTranslator.FromHtml("#FEAE2C");
    public static readonly Color OnAmberContainer = ColorTranslator.FromHtml("#291800");
    public static readonly Color BrandSilver = ColorTranslator.FromHtml("#B5B9BC");
    public static readonly Color DarkHigh = ColorTranslator.FromHtml("#272B2D");
    public static readonly Color DarkOutline = ColorTranslator.FromHtml("#444749");

    public static readonly Color Surface = ColorTranslator.FromHtml("#F7FAFC");
    public static readonly Color SurfaceLow = ColorTranslator.FromHtml("#F1F4F6");
    public static readonly Color SurfaceContainer = ColorTranslator.FromHtml("#EBEEF1");
    public static readonly Color CardBg = Color.White;
    public static readonly Color TextPrimary = ColorTranslator.FromHtml("#181C1E");
    public static readonly Color TextSecondary = ColorTranslator.FromHtml("#444749");
    public static readonly Color TextMuted = ColorTranslator.FromHtml("#74777A");
    public static readonly Color Border = ColorTranslator.FromHtml("#C4C7C9");

    public static readonly Color PrimaryButton = ColorTranslator.FromHtml("#121617");
    public static readonly Color Success = ColorTranslator.FromHtml("#15803D");
    public static readonly Color SecondaryText = ColorTranslator.FromHtml("#835500");
    public static readonly Color Danger = ColorTranslator.FromHtml("#BA1A1A");
    public static readonly Color DangerBg = ColorTranslator.FromHtml("#FFDAD6");
    public static readonly Color DangerText = ColorTranslator.FromHtml("#93000A");

    public static Font DisplayLg => new("Segoe UI", 20f, FontStyle.Bold);
    public static Font HeadlineMd => new("Segoe UI", 15f, FontStyle.Bold);
    public static Font TitleLg => new("Segoe UI", 12.5f, FontStyle.Bold);
    public static Font BodyMd => new("Segoe UI", 10f, FontStyle.Regular);
    public static Font LabelMd => new("Segoe UI", 9.5f, FontStyle.Bold);
    public static Font MonoMd => new("Consolas", 10f, FontStyle.Regular);

    public static void ConfigureRtlForm(Form form, string title, int width = 1220, int height = 780)
    {
        form.Text = title;
        form.RightToLeft = RightToLeft.Yes;
        form.RightToLeftLayout = true;
        form.BackColor = Surface;
        form.ForeColor = TextPrimary;
        form.Font = BodyMd;
        form.StartPosition = FormStartPosition.CenterScreen;
        form.Size = new Size(width, height);
        form.MinimumSize = new Size(920, 620);
    }

    public static Button CreatePrimaryButton(string text, int width = 180, int height = 40)
    {
        var btn = new Button
        {
            Text = text,
            Width = width,
            Height = height,
            BackColor = PrimaryButton,
            ForeColor = Color.White,
            FlatStyle = FlatStyle.Flat,
            Font = LabelMd,
            Cursor = Cursors.Hand
        };
        btn.FlatAppearance.BorderSize = 0;
        btn.FlatAppearance.MouseOverBackColor = BrandCharcoal;
        return btn;
    }

    public static Button CreateSecondaryButton(string text, int width = 140, int height = 38)
    {
        var btn = new Button
        {
            Text = text,
            Width = width,
            Height = height,
            BackColor = SurfaceLow,
            ForeColor = TextPrimary,
            FlatStyle = FlatStyle.Flat,
            Font = LabelMd,
            Cursor = Cursors.Hand
        };
        btn.FlatAppearance.BorderColor = Border;
        btn.FlatAppearance.BorderSize = 1;
        return btn;
    }

    public static Button CreateAmberButton(string text, int width = 150, int height = 38)
    {
        var btn = new Button
        {
            Text = text,
            Width = width,
            Height = height,
            BackColor = AmberContainer,
            ForeColor = OnAmberContainer,
            FlatStyle = FlatStyle.Flat,
            Font = LabelMd,
            Cursor = Cursors.Hand
        };
        btn.FlatAppearance.BorderSize = 0;
        return btn;
    }

    public static Panel CreateCardPanel(int padding = 20)
    {
        var panel = new Panel
        {
            BackColor = CardBg,
            Padding = new Padding(padding),
            BorderStyle = BorderStyle.FixedSingle
        };
        return panel;
    }

    public static DataGridView CreateStyledGrid()
    {
        var grid = new DataGridView
        {
            Dock = DockStyle.Fill,
            BackgroundColor = CardBg,
            BorderStyle = BorderStyle.FixedSingle,
            CellBorderStyle = DataGridViewCellBorderStyle.SingleHorizontal,
            GridColor = Border,
            EnableHeadersVisualStyles = false,
            AllowUserToAddRows = false,
            AllowUserToDeleteRows = false,
            RowHeadersVisible = false,
            SelectionMode = DataGridViewSelectionMode.FullRowSelect,
            AutoSizeColumnsMode = DataGridViewAutoSizeColumnsMode.Fill,
            RightToLeft = RightToLeft.Yes,
            Font = BodyMd
        };

        grid.ColumnHeadersDefaultCellStyle = new DataGridViewCellStyle
        {
            BackColor = SurfaceLow,
            ForeColor = TextSecondary,
            Font = LabelMd,
            Padding = new Padding(8, 10, 8, 10),
            Alignment = DataGridViewContentAlignment.MiddleRight
        };
        grid.ColumnHeadersHeight = 42;
        grid.ColumnHeadersBorderStyle = DataGridViewHeaderBorderStyle.Single;

        grid.DefaultCellStyle = new DataGridViewCellStyle
        {
            BackColor = CardBg,
            ForeColor = TextPrimary,
            SelectionBackColor = SurfaceContainer,
            SelectionForeColor = TextPrimary,
            Padding = new Padding(8, 6, 8, 6),
            Alignment = DataGridViewContentAlignment.MiddleRight
        };
        grid.RowTemplate.Height = 40;

        return grid;
    }

    public static Panel BuildSidebarHeader(string portalSubtitle)
    {
        var header = new Panel
        {
            Dock = DockStyle.Top,
            Height = 76,
            BackColor = BrandCharcoal,
            Padding = new Padding(12)
        };

        var title = new Label
        {
            Text = "Bridge Junction",
            ForeColor = Color.White,
            Font = TitleLg,
            AutoSize = true,
            Location = new Point(16, 14)
        };

        var sub = new Label
        {
            Text = portalSubtitle,
            ForeColor = BrandAmber,
            Font = LabelMd,
            AutoSize = true,
            Location = new Point(16, 42)
        };

        var divider = new Panel
        {
            Dock = DockStyle.Bottom,
            Height = 1,
            BackColor = DarkOutline
        };

        header.Controls.Add(title);
        header.Controls.Add(sub);
        header.Controls.Add(divider);
        return header;
    }

    public static Button CreateSidebarNavButton(string text, bool active)
    {
        var btn = new Button
        {
            Text = "  " + text,
            Dock = DockStyle.Top,
            Height = 44,
            FlatStyle = FlatStyle.Flat,
            Font = LabelMd,
            TextAlign = ContentAlignment.MiddleLeft,
            Cursor = Cursors.Hand,
            BackColor = active ? AmberContainer : BrandCharcoal,
            ForeColor = active ? OnAmberContainer : BrandSilver
        };
        btn.FlatAppearance.BorderSize = 0;
        btn.FlatAppearance.MouseOverBackColor = active ? AmberContainer : DarkHigh;
        return btn;
    }
}
