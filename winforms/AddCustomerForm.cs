using System;
using System.Drawing;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

public class AddCustomerForm : Form
{
    public AddCustomerForm()
    {
        Theme.ConfigureRtlForm(this, "إضافة عميل جديد — Bridge Junction", 760, 620);
        MinimumSize = new Size(680, 560);

        var card = Theme.CreateCardPanel(28);
        card.Dock = DockStyle.Fill;

        var title = new Label { Text = "بيانات العميل الأساسية", Font = Theme.TitleLg, AutoSize = true, Location = new Point(28, 20) };
        var sub = new Label { Text = "يرجى تعبئة الحقول المطلوبة لتسجيل العميل في النظام.", Font = Theme.BodyMd, ForeColor = Theme.TextSecondary, AutoSize = true, Location = new Point(28, 48) };

        var grid = new TableLayoutPanel
        {
            Location = new Point(28, 90),
            Size = new Size(680, 380),
            ColumnCount = 2,
            RowCount = 4
        };
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 50f));

        var txtName = AddField(grid, "الاسم الكامل للعميل", 0, 0);
        var txtPhone = AddField(grid, "رقم الجوال", 1, 0);
        var txtEmail = AddField(grid, "البريد الإلكتروني", 0, 1);
        var txtCompany = AddField(grid, "اسم المنشأة / المتجر", 1, 1);
        var txtCity = AddField(grid, "المدينة والعنوان", 0, 2);
        var txtCredit = AddField(grid, "الحد الائتماني (ريال)", 1, 2);
        txtCredit.Text = "15000";

        var lblNotes = new Label { Text = "ملاحظات إضافية", Font = Theme.LabelMd, AutoSize = true, Location = new Point(28, 395) };
        var txtNotes = new TextBox
        {
            Location = new Point(28, 420),
            Size = new Size(680, 64),
            Multiline = true,
            BorderStyle = BorderStyle.FixedSingle
        };

        var btnCancel = Theme.CreateSecondaryButton("إلغاء", 120, 40);
        btnCancel.Location = new Point(168, 505);
        btnCancel.Click += (_, _) => { DialogResult = DialogResult.Cancel; Close(); };

        var btnSave = Theme.CreatePrimaryButton("حفظ بيانات العميل", 170, 40);
        btnSave.Location = new Point(28, 505);
        btnSave.Click += (_, _) =>
        {
            if (string.IsNullOrWhiteSpace(txtName.Text) || string.IsNullOrWhiteSpace(txtPhone.Text))
            {
                MessageBox.Show("يرجى إدخال اسم العميل ورقم الجوال.", "تنبيه", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }
            decimal.TryParse(txtCredit.Text, out var credit);
            AppStore.Instance.Customers.Insert(0, new Customer
            {
                Id = $"cus-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}",
                FullName = txtName.Text.Trim(),
                Phone = txtPhone.Text.Trim(),
                Email = txtEmail.Text.Trim(),
                Company = string.IsNullOrWhiteSpace(txtCompany.Text) ? "عميل فردي" : txtCompany.Text.Trim(),
                CityAddress = txtCity.Text.Trim(),
                CreditLimit = credit > 0 ? credit : 15000m,
                Notes = txtNotes.Text.Trim()
            });
            MessageBox.Show("تم حفظ بيانات العميل بنجاح.", "نجاح", MessageBoxButtons.OK, MessageBoxIcon.Information);
            DialogResult = DialogResult.OK;
            Close();
        };

        card.Controls.AddRange(new Control[] { title, sub, grid, lblNotes, txtNotes, btnCancel, btnSave });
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
