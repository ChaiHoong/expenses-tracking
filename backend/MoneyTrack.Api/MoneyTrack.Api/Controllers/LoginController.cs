
using Microsoft.AspNetCore.Mvc;
using MoneyTrack.Api.Models.Requests;
using MoneyTrack.Api.Services;

namespace MoneyTrack.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LoginController : ControllerBase
    {
        private const string RefreshCookieName = "moneytrack.refresh";
        private readonly IUserService _userService;

        public LoginController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpPost]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var result = await _userService.LoginAsync(request);
            if (result is null)
            {
                return Unauthorized(new { message = "Invalid email or password." });
            }

            SetRefreshCookies(result);
            return Ok(result.Response);
        }

        [HttpPost("refresh")]
        public async Task<IActionResult> Refresh()
        {
            if (!Request.Cookies.TryGetValue(RefreshCookieName, out var refreshToken))
            {
                return Unauthorized();
            }

            var result = await _userService.RefreshAsync(refreshToken);
            if (result is null)
            {
                Response.Cookies.Delete(RefreshCookieName, CreateCookieOptions());
                return Unauthorized();
            }

            SetRefreshCookies(result);
            return Ok(result.Response);
        }

        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            if (Request.Cookies.TryGetValue(RefreshCookieName, out var refreshToken))
            {
                await _userService.RevokeRefreshTokenAsync(refreshToken);
            }

            Response.Cookies.Delete(RefreshCookieName, CreateCookieOptions());
            return NoContent();
        }

        private void SetRefreshCookies(AuthenticatedSession session)
        {
            var options = CreateCookieOptions();
            
            if (session.IsPersistent)
            {
                options.Expires = new DateTimeOffset(session.RefreshTokenExpiresAt);
            }
            Response.Cookies.Append(RefreshCookieName, session.RefreshToken, options);
        }
        
        private CookieOptions CreateCookieOptions() => new()
        {
            HttpOnly = true,
            Secure = Request.IsHttps,
            SameSite = SameSiteMode.Lax,
            Path = "/api/login",
            IsEssential = true
        };
    }
}