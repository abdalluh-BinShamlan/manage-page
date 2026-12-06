using System;
using System.Drawing;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

public class AddProductForm : Form
{
    public AddProductForm()
    {
        Theme.ConfigureRtlForm(this, "إضافة منتج جديد — Bridge Junction", 760, 620);
        MinimumSize = new Size(680, 560);

        var card = Theme.CreateCardPanel(28);
        card.Dock = DockStyle.Fill;

        var title = new Label { Text = "تفاصيل المنتج", Font = Theme.TitleLg, AutoSize = true, Location = new Point(28, 20) };
        var sub = new Label { Text = "أدخل مواصفات المنتج وسعر البيع والكمية المتوفرة لإضافته إلى المتجر.", Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(28, 48) };

        var grid = new TableLayoutPanel
        {
            Location = new Point(28, 90),
            Size = new Size(680, 300),
            ColumnCount = 2,
            RowCount = 3
        };
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));

        var txtName = AddField(grid, "اسم المنتج", 0, 0);
        var txtSku = AddField(grid, "رمز المنتج (SKU)", 1, 0);

        var catHost = new Panel { Dock = DockStyle.Fill, Padding = new Padding(6) };
        var lblCat = new Label { Text = "التصنيف", Font = Theme.LabelMd, AutoSize = true, Location = new Point(6, 4) };
        var cmbCat = new ComboBox { Location = new Point(6, 28), Width = 310, DropDownStyle = ComboBoxStyle.DropDownList, Font = Theme.BodyMd };
        cmbCat.Items.AddRange(new object[] { "أجهزة نقاط البيع", "مستلزمات مكتبية", "ملحقات وكابلات" });
        cmbCat.SelectedIndex = 0;
        catHost.Controls.Add(lblCat);
        catHost.Controls.Add(cmbCat);
        grid.Controls.Add(catHost, 0, 1);

        var txtPrice = AddField(grid, "السعر (ريال)", 1, 1);
        var txtQty = AddField(grid, "الكمية المتوفرة في المخزون", 0, 2);
        var txtUnit = AddField(grid, "وحدة القياس", 1, 2);
        txtUnit.Text = "قطعة";

        var lblDesc = new Label { Text = "وصف المنتج", Font = Theme.LabelMd, AutoSize = true, Location = new Point(28, 395) };
        var txtDesc = new TextBox
        {
            Location = new Point(28, 420),
            Size = new Size(680, 64),
            Multiline = true,
            BorderStyle = BorderStyle.FixedSingle
        };

        var btnCancel = Theme.CreateSecondaryButton("إلغاء", 120, 40);
        btnCancel.Location = new Point(168, 505);
        btnCancel.Click += (_, _) => { DialogResult = DialogResult.Cancel; Close(); };

        var btnSave = Theme.CreatePrimaryButton("حفظ وإضافة المنتج", 170, 40);
        btnSave.Location = new Point(28, 505);
        btnSave.Click += (_, _) =>
        {
            if (string.IsNullOrWhiteSpace(txtName.Text) || string.IsNullOrWhiteSpace(txtSku.Text))
            {
                MessageBox.Show("يرجى إدخال اسم المنتج ورمزه.", "تنبيه", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            decimal.TryParse(txtPrice.Text, out var price);
            int.TryParse(txtQty.Text, out var stock);

            AppStore.Instance.Products.Insert(0, new Product
            {
                Id = $"prd-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}",
                Name = txtName.Text.Trim(),
                Sku = txtSku.Text.Trim(),
                Category = cmbCat.SelectedItem?.ToString() ?? "أجهزة نقاط البيع",
                Price = price > 0 ? price : 100m,
                Stock = Math.Max(0, stock),
                Unit = string.IsNullOrWhiteSpace(txtUnit.Text) ? "قطعة" : txtUnit.Text.Trim(),
                Description = txtDesc.Text.Trim()
            });
            MessageBox.Show("تم حفظ وإضافة المنتج إلى المتجر بنجاح.", "نجاح", MessageBoxButtons.OK, MessageBoxIcon.Information);
            DialogResult = DialogResult.OK;
            Close();
        };

        card.Controls.AddRange(new Control[] { title, sub, grid, lblDesc, txtDesc, btnCancel, btnSave });
        Controls.Add(card);
    }

    private static TextBox AddField(TableLayoutPanel grid, string label, int col, int row)
    {
        var host = new Panel { Dock = DockStyle.Fill, Padding = new Padding(6) };
        var lbl = new Label { Text = label, Font = Theme.LabelMd, AutoSize = true, Location = new Point(6, 4) };
        var tb = new TextBox { Location = new Point(6, 28), Width = 310, Font = Theme.BodyMd, BorderStyle = BorderStyle.FixedSingle };
        host.Controls.Add(lbl);
        host.Controls.Add(tb);
        grid.Controls.Add(host, col, row);
        return tb;
    }
}
