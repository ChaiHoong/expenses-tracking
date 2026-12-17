namespace MoneyTrack.Api.Models.Entities
{
    public class Expense
    {
        public int Id { get; set; }
        public string Category { get; set; } = "";
        public string? Description { get; set; }
        public DateTime? Date { get; set; }
        public decimal Amount { get; set; }

        public int UserId { get; set; }
        public User User { get; set; } = new();
    }
}
