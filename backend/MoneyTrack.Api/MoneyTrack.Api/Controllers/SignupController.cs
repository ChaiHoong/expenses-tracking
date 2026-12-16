using Microsoft.AspNetCore.Mvc;
using MoneyTrack.Api.Models.Requests;
using MoneyTrack.Api.Services;

namespace MoneyTrack.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SignupController : ControllerBase
    {
        private readonly IUserService _userService;

        public SignupController(IUserService userService)
        {
            _userService = userService;
        }


        [HttpPost]
        public async Task<IActionResult> Signup([FromBody] SignupRequest request)
        {
            var result = await _userService.SignupAsync(request);

            if (result is null)
            {
                return Conflict(new { message = "Email was already registered." });
            }
            // validate, create user, etc.
            return Created($"api/users/{result.Id}", result);
        }
    }
}