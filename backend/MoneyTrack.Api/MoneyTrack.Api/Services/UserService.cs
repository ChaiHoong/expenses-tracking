using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using MoneyTrack.Api.Data;
using MoneyTrack.Api.Models.Entities;
using MoneyTrack.Api.Models.Requests;
using MoneyTrack.Api.Models.Responses;
using System.Security.Cryptography;

namespace MoneyTrack.Api.Services
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _db;
        private readonly IPasswordHasher<User> _hasher;
        private readonly IConfiguration _configuration;

        public UserService(AppDbContext db, IPasswordHasher<User> hasher, IConfiguration configuration)
        {
            _db = db;
            _hasher = hasher;
            _configuration = configuration;
        }

        public async Task<UserResponse?> SignupAsync(SignupRequest request)
        {
            var email = request.Email.Trim().ToLowerInvariant();

            if (await _db.Users.AnyAsync(u => u.Email == email))
            {
                return null;
            }

            var user = new User
            {
                Email = email,
                Name = request.Name,
                CreationTime = DateTime.UtcNow
            };

            user.PasswordHash = _hasher.HashPassword(user, request.Password);
            _db.Users.Add(user);

            try
            {
                await _db.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                return null;
            }

            return new UserResponse { Id = user.Id, Email = user.Email, Name = user.Name };
        }

        public async Task<AuthenticatedSession?> LoginAsync(LoginRequest request)
        {
            var email = request.Email.Trim().ToLowerInvariant();
            var user = await _db.Users.FirstOrDefaultAsync(x => x.Email == email);
            if (user is null)
            {
                return null;
            }

            var result = _hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
            if (result == PasswordVerificationResult.Failed)
            {
                return null;
            }

            if (result == PasswordVerificationResult.SuccessRehashNeeded)
            {
                user.PasswordHash = _hasher.HashPassword(user, request.Password);
                await _db.SaveChangesAsync();
            }
            //generate a refresh token that is to identify user for beyond this session, unlike jwt that is only for API calls.
            var now = DateTime.UtcNow;
            var rawRefreshToken = CreateRefreshToken();

            var refreshToken = new RefreshToken
            {
                TokenHash = HashRefreshToken(rawRefreshToken),
                ExpiresAt = now.AddDays(request.KeepLoggedIn ? 365 : 1),
                IsPersistent = request.KeepLoggedIn,
                UserId = user.Id,
            };
            _db.RefreshTokens.Add(refreshToken);
            await _db.SaveChangesAsync();

            return new AuthenticatedSession
            {
                Response = CreateLoginResponse(user),
                RefreshToken = rawRefreshToken,
                RefreshTokenExpiresAt = refreshToken.ExpiresAt,
                IsPersistent = refreshToken.IsPersistent
            };
        }

        public async Task<AuthenticatedSession?> RefreshAsync(string refreshToken)
        {
            var tokenHash = HashRefreshToken(refreshToken);
            var now = DateTime.UtcNow;

            var storedToken = await _db.RefreshTokens
                .Include(token => token.User)
                .SingleOrDefaultAsync(token =>
                token.TokenHash == tokenHash &&
                token.ExpiresAt > now);

            if (storedToken is null)
            {
                return null;
            }

            var replacementToken = CreateRefreshToken();

            storedToken.TokenHash = HashRefreshToken(replacementToken);
            storedToken.ExpiresAt = now.AddDays(storedToken.IsPersistent ? 365 : 1);

            await _db.SaveChangesAsync();

            return new AuthenticatedSession
            {
                Response = CreateLoginResponse(storedToken.User),
                RefreshToken = replacementToken,
                RefreshTokenExpiresAt = storedToken.ExpiresAt,
                IsPersistent = storedToken.IsPersistent
            };
        }

        public async Task RevokeRefreshTokenAsync(string refreshToken)
        {
            var tokenHash = HashRefreshToken(refreshToken);

            var storedToken = await _db.RefreshTokens
                .SingleOrDefaultAsync(token => token.TokenHash == tokenHash);

            if (storedToken is null)
            {
                return;
            }

            _db.RefreshTokens.Remove(storedToken);
            await _db.SaveChangesAsync();
        }

        private static string CreateRefreshToken()
        {
            return Convert.ToBase64String(RandomNumberGenerator.GetBytes(64))
                .TrimEnd('=')
                .Replace('+', '-')
                .Replace('/', '_');
        }

        private static string HashRefreshToken(string refreshToken)
        {
            return Convert.ToHexString(
                SHA256.HashData(Encoding.UTF8.GetBytes(refreshToken)));
        }

        private LoginResponse CreateLoginResponse(User user)
        {
            var jwt = _configuration.GetSection("Jwt");
            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwt["Key"]!));

            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256);

            var expiresAt = DateTime.UtcNow.AddMinutes(jwt.GetValue<int>("ExpiresMinutes", 60));

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email.ToString()),
                new Claim(ClaimTypes.Name, user.Name.ToString()),
            };

            var token = new JwtSecurityToken(
                issuer: jwt["Issuer"],
                audience: jwt["Audience"],
                claims: claims,
                expires: expiresAt,
                signingCredentials: credentials);

            return new LoginResponse
            {
                Token = new JwtSecurityTokenHandler().WriteToken(token),
                User = new UserResponse
                {
                    Id = user.Id,
                    Email = user.Email,
                    Name = user.Name
                }
            };
        }
    }
}