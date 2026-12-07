using Entidades;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Entidades.DTOs.Cliente
{
    public class ModificarClienteDTO
    {
        [Required(ErrorMessage = "El nombre es obligatorio.")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "El nombre debe contener entre 3 y 100 caracteres.")]
        // Permite letras (con tildes/ñ), espacios y apóstrofes simples para nombres compuestos
        [RegularExpression(@"^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s']+$", ErrorMessage = "El nombre solo puede contener letras y espacios.")]
        public string Nombre { get; set; } = null!;
        [Required(ErrorMessage = "El apellido es obligatorio.")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "El apellido debe contener entre 3 y 100 caracteres.")]
        // Permite letras (con tildes/ñ), espacios y apóstrofes simples para nombres compuestos
        [RegularExpression(@"^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s']+$", ErrorMessage = "El apellido solo puede contener letras y espacios.")]
        public string Apellido { get; set; } = null!;
        [Required(ErrorMessage = "El teléfono es obligatorio.")]
        [StringLength(20, MinimumLength = 6, ErrorMessage = "El teléfono debe contener entre 6 y 20 caracteres.")]
        // Permite números, espacios, guiones y el signo '+' para características internacionales o locales
        [RegularExpression(@"^[0-9\s\-\+\(\)]{6,20}$", ErrorMessage = "Ingrese un número de teléfono válido (ej: +543493123456 o 03493-123456).")]
        public string Telefono { get; set; } = null!;
        [Required(ErrorMessage = "El DNI es obligatorio.")]
        [RegularExpression(@"^\d{7,8}$", ErrorMessage = "El DNI debe contener únicamente entre 7 y 8 dígitos numéricos, sin puntos ni espacios.")]
        public string DNI { get; set; } = null!;
        [Required(ErrorMessage = "El CUIL es obligatorio.")]
        [RegularExpression(@"^\d{11}$", ErrorMessage = "El CUIL debe contener únicamente 11 dígitos numéricos, sin puntos ni espacios.")]
        public string Cuil { get; set; } = null!;
        [Required(ErrorMessage = "La localidad es obligatoria.")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "La localidad debe tener entre 2 y 100 caracteres.")]
        public string Localidad { get; set; } = null!;
        [Required(ErrorMessage = "El domicilio es obligatorio.")]
        [StringLength(150, MinimumLength = 3, ErrorMessage = "El domicilio debe tener entre 3 y 150 caracteres.")]
        public string Domicilio { get; set; } = null!;
        [Required(ErrorMessage = "El código postal es obligatorio.")]
        [Range(1000, 9999, ErrorMessage = "El código postal debe ser un número entre 1000 y 9999.")]
        public int CP { get; set; }
        [Required(ErrorMessage = "El estado civil es obligatorio.")]
        public EstadoCivil EstadoCivil { get; set; }
        [Required(ErrorMessage = "El estado laboral es obligatorio.")]
        public EstadoLaboral EstadoLaboral { get; set; }
    }
}
