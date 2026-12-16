using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using MoneyTrack.Api.Data;
using MoneyTrack.Api.Models.Entities;
using MoneyTrack.Api.Models.Requests;
using MoneyTrack.Api.Models.Responses;

namespace MoneyTrack.Api.Services
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _db;
        private readonly IPasswordHasher<User> _hasher;

        public UserService(AppDbContext db, IPasswordHasher<User> hasher)
        {
            _db = db;
            _hasher = hasher;
        }

        public async Task<UserResponse?> SignupAsync(SignupRequest request)
        {
            var email = request.Email.Trim().ToLowerInvariant();

            //if users already matched, can return null to tell user email taken.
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
                // Two signups with same email concurrently; caught by unique index./
                return null;
            }

            return new UserResponse { Id = user.Id, Email = user.Email, Name = user.Name };
        }
    }
}
