using Api.Security;
using Xunit;

namespace Api.Tests;

public class RateLimitPartitionKeyTests
{
    [Theory]
    [InlineData("203.0.113.7", "203.0.113.7")]
    [InlineData("::ffff:203.0.113.7", "203.0.113.7")]
    [InlineData("2001:db8:1:1::1", "2001:db8:1:1::/64")]
    [InlineData("2001:db8:1:1:ffff:ffff:ffff:ffff", "2001:db8:1:1::/64")]
    [InlineData("2001:db8:1:2::1", "2001:db8:1:2::/64")]
    [InlineData("unknown", "unknown")]
    public void FromClientIp_ReturnsExpectedKey(string clientIp, string expected)
    {
        Assert.Equal(expected, RateLimitPartitionKey.FromClientIp(clientIp));
    }
}
