using System;
using System.Drawing;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

public class AddSellerForm : Form
{
    public AddSellerForm()
    {
        Theme.ConfigureRtlForm(this, "إضافة بائع جديد — Bridge Junction", 760, 620);
        MinimumSize = new Size(680, 560);

        var card = Theme.CreateCardPanel(28);
        card.Dock = DockStyle.Fill;

        var title = new Label { Text = "بيانات البائع وحساب البيع", Font = Theme.TitleLg, AutoSize = true, Location = new Point(28, 20) };
        var sub = new Label { Text = "أدخل معلومات البائع لمنحه صلاحية إضافة المنتجات واستقبال الطلبات.", Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(28, 48) };

        var grid = new TableLayoutPanel
        {
            Location = new Point(28, 90),
            Size = new Size(680, 300),
            ColumnCount = 2,
            RowCount = 3
        };
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));

        var txtName = AddField(grid, "اسم البائع الكامل", 0, 0);
        var txtPhone = AddField(grid, "رقم الجوال", 1, 0);
        var txtEmail = AddField(grid, "البريد الإلكتروني", 0, 1);
        var txtDept = AddField(grid, "اسم القسم / المتجر", 1, 1);
        var txtCr = AddField(grid, "رقم الهوية / السجل التجاري", 0, 2);
        var txtComm = AddField(grid, "نسبة العمولة (%)", 1, 2);
        txtComm.Text = "5.0";

        var lblPass = new Label { Text = "كلمة المرور المؤقتة", Font = Theme.LabelMd, AutoSize = true, Location = new Point(28, 400) };
        var txtPass = new TextBox
        {
            Location = new Point(28, 424),
            Size = new Size(680, 30),
            UseSystemPasswordChar = true,
            BorderStyle = BorderStyle.FixedSingle
        };

        var btnCancel = Theme.CreateSecondaryButton("إلغاء", 120, 40);
        btnCancel.Location = new Point(168, 500);
        btnCancel.Click += (_, _) => { DialogResult = DialogResult.Cancel; Close(); };

        var btnSave = Theme.CreatePrimaryButton("حفظ بيانات البائع", 170, 40);
        btnSave.Location = new Point(28, 500);
        btnSave.Click += (_, _) =>
        {
            if (string.IsNullOrWhiteSpace(txtName.Text) || string.IsNullOrWhiteSpace(txtDept.Text))
            {
                MessageBox.Show("يرجى إدخال اسم البائع واسم القسم.", "تنبيه", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            decimal.TryParse(txtComm.Text, out var comm);
            AppStore.Instance.Sellers.Add(new Seller
            {
                Id = $"sel-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}",
                FullName = txtName.Text.Trim(),
                Phone = txtPhone.Text.Trim(),
                Email = txtEmail.Text.Trim(),
                Department = txtDept.Text.Trim(),
                CrNumber = txtCr.Text.Trim(),
                CommissionRate = comm > 0 ? comm : 5m,
                OrdersCount = 0,
                TotalSales = 0m
            });
            MessageBox.Show("تم حفظ بيانات البائع بنجاح.", "نجاح", MessageBoxButtons.OK, MessageBoxIcon.Information);
            DialogResult = DialogResult.OK;
            Close();
        };

        card.Controls.AddRange(new Control[] { title, sub, grid, lblPass, txtPass, btnCancel, btnSave });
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
