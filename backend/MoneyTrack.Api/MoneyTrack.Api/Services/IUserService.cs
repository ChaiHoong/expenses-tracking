using MoneyTrack.Api.Models.Requests;
using MoneyTrack.Api.Models.Responses;

namespace MoneyTrack.Api.Services
{
    public interface IUserService
    {
        /// <summary>Returns null if the email is already registered.</summary>
        Task<UserResponse?> SignupAsync(SignupRequest request);

        Task<AuthenticatedSession?> LoginAsync(LoginRequest request);
        Task<AuthenticatedSession?> RefreshAsync(string refreshToken);
        Task RevokeRefreshTokenAsync(string refreshToken);
    }
}
