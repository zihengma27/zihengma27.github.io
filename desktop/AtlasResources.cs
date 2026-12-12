using System.Reflection;

namespace MathAtlas;

internal sealed class AtlasResources
{
    private const string Prefix = "site/";
    private readonly Assembly _assembly = typeof(AtlasResources).Assembly;
    private readonly Dictionary<string, string> _paths;

    public AtlasResources()
    {
        _paths = _assembly.GetManifestResourceNames()
            .Where(name => name.StartsWith(Prefix, StringComparison.Ordinal))
            .ToDictionary(name => name[Prefix.Length..].Replace('\\', '/'), StringComparer.Ordinal);
    }

    public (Stream Content, string MimeType)? Open(Uri uri)
    {
        string path = Uri.UnescapeDataString(uri.AbsolutePath).TrimStart('/');
        if (path.Length == 0 || path.EndsWith('/'))
            path += "index.html";

        if (!_paths.TryGetValue(path, out string? resource) || _assembly.GetManifestResourceStream(resource) is not Stream stream)
            return null;

        string mimeType = Path.GetExtension(path) switch
        {
            ".html" => "text/html; charset=utf-8",
            ".css" => "text/css; charset=utf-8",
            ".js" => "text/javascript; charset=utf-8",
            ".svg" => "image/svg+xml",
            ".png" => "image/png",
            ".webmanifest" => "application/manifest+json",
            ".jpg" => "image/jpeg",
            ".webp" => "image/webp",
            _ => "application/octet-stream",
        };
        return (stream, mimeType);
    }
}
