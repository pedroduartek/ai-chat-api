using System.Net;
using System.Net.Sockets;

namespace Api.Security;

public static class RateLimitPartitionKey
{
    /// <summary>
    /// Groups IPv6 clients by /64, the smallest block a provider hands out, so one
    /// client cannot get a fresh bucket by rotating addresses inside its own network.
    /// </summary>
    public static string FromClientIp(string clientIp)
    {
        if (!IPAddress.TryParse(clientIp, out var address))
            return clientIp;

        if (address.IsIPv4MappedToIPv6)
            return address.MapToIPv4().ToString();

        if (address.AddressFamily != AddressFamily.InterNetworkV6)
            return address.ToString();

        var bytes = address.GetAddressBytes();
        Array.Clear(bytes, 8, 8);
        return $"{new IPAddress(bytes)}/64";
    }
}
