namespace MoneyTrack.Api.Models.Entities
{
    public class RefreshToken
    {
        public int Id {  get; set; }
        public string TokenHash { get; set; } = "";
        public DateTime ExpiresAt { get;set; }
        public bool IsPersistent { get; set; }
        public int UserId { get; set; }
        public User User { get; set; } = null!;
    }
}
