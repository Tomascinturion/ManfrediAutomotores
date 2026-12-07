using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades.DTOs.Admin
{
    public class LoginAdministradorDTO
    {
        public string Usuario { get; set; } = null!;
        public string Password { get; set; } = null!;
    }
}
