using MoneyTrack.Api.Models.Responses;

namespace MoneyTrack.Api.Services
{
    public sealed class AuthenticatedSession
    {
        public LoginResponse Response { get; init; } = new();
        public string RefreshToken { get; init; } = "";
        public DateTime RefreshTokenExpiresAt { get; init; }
        public bool IsPersistent { get; init; }
    }
}
