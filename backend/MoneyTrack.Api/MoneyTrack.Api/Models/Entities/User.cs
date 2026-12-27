namespace MoneyTrack.Api.Models.Entities
{
    public class User
    {
        public int Id { get; set; }
        public string Email { get; set; } = "";
        public string PasswordHash { get; set; } = "";
        public string Name { get; set; } = "";
        public DateTime CreationTime { get; set; }
        public List<Expense> Expenses { get; set; } = new();
        public List<RefreshToken> RefreshTokens { get; set; } = new();
    }
}
