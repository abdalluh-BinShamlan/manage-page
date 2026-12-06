using System;
using System.Windows.Forms;

namespace BridgeJunction.WinForms;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();

        while (true)
        {
            using var loginForm = new LoginForm();
            if (loginForm.ShowDialog() != DialogResult.OK || !loginForm.LoginSucceeded)
            {
                break;
            }

            bool loggedOut = false;

            switch (loginForm.AuthenticatedRole)
            {
                case UserRole.Manager:
                    using (var managerForm = new ManagerForm())
                    {
                        Application.Run(managerForm);
                        loggedOut = managerForm.LoggedOut;
                    }
                    break;

                case UserRole.Seller:
                    using (var sellerForm = new SellerForm())
                    {
                        Application.Run(sellerForm);
                        loggedOut = sellerForm.LoggedOut;
                    }
                    break;

                case UserRole.Customer:
                    using (var customerForm = new CustomerForm())
                    {
                        Application.Run(customerForm);
                        loggedOut = customerForm.LoggedOut;
                    }
                    break;
            }

            if (!loggedOut)
            {
                break;
            }
        }
    }
}
