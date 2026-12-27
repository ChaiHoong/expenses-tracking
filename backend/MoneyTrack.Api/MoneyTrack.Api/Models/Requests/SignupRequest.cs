using System.ComponentModel.DataAnnotations;

namespace MoneyTrack.Api.Models.Requests
{
    public class SignupRequest
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = "";

        [Required]
        [StringLength(64, MinimumLength = 8)]
        public string Password { get; set; } = "";

        [Required]
        public string Name { get; set; } = "";
    }
}
