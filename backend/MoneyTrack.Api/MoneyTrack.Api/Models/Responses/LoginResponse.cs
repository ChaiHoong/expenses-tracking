namespace MoneyTrack.Api.Models.Responses
{
    public class LoginResponse
    {
        public string Token = "";
        public UserResponse User = new();
    }
}
