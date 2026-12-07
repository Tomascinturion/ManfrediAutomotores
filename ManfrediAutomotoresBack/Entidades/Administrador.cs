using System;
using System.Collections.Generic;
using System.Text;

namespace Entidades
{
    public class Administrador
    {
        public int IdAdministrador { get; set; }

        public string Usuario { get; set; } = null!;
        public string PasswordHash { get; set; } = null!;
    }
}
