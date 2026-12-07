using System.Collections.Generic;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace Api.Tests;

public class OpenApiExposureTests
{
    private static WebApplicationFactory<Program> BuildFactory(string environment) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(environment);
            builder.ConfigureAppConfiguration((_, configBuilder) =>
            {
                configBuilder.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Turnstile:Enabled"] = "false",
                    ["Warmup:Enabled"] = "false"
                });
            });
        });

    [Fact]
    public async Task OpenApi_IsNotExposed_InProduction()
    {
        using var factory = BuildFactory("Production");
        using var client = factory.CreateClient();

        var swagger = await client.GetAsync("/swagger/index.html");
        var openApi = await client.GetAsync("/openapi/v1.json");

        Assert.Equal(HttpStatusCode.NotFound, swagger.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, openApi.StatusCode);
    }

    [Fact]
    public async Task OpenApi_IsExposed_InDevelopment()
    {
        using var factory = BuildFactory("Development");
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/openapi/v1.json");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Root_ReturnsOpenApiDocsLink_InDevelopment()
    {
        using var factory = BuildFactory("Development");
        using var client = factory.CreateClient();

        var payload = await client.GetFromJsonAsync<JsonElement>("/");

        Assert.Equal("/openapi/v1.json", payload.GetProperty("docs").GetString());
    }
}
