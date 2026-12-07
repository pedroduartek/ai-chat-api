using System.Text.Json.Serialization;

namespace Api.Application;

public sealed record ChatCompletionRequest(
    string Model,
    IReadOnlyList<ChatMessage> Messages,
    bool Stream,
    ChatGenerationOptions Options);

public sealed record ChatMessage(string Role, string Content);

// Ollama reads options in snake_case and silently ignores any other name.
public sealed record ChatGenerationOptions(
    [property: JsonPropertyName("temperature")] double Temperature,
    [property: JsonPropertyName("top_p")] double TopP,
    [property: JsonPropertyName("top_k")] int TopK,
    [property: JsonPropertyName("repeat_penalty")] double RepeatPenalty,
    [property: JsonPropertyName("num_predict")] int NumPredict,
    [property: JsonPropertyName("num_ctx")] int NumCtx);
