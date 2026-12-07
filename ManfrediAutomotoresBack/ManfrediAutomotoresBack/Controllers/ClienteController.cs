using Microsoft.AspNetCore.Mvc;

namespace ManfrediAutomotoresBack.Controllers
{
    public class ClienteController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
