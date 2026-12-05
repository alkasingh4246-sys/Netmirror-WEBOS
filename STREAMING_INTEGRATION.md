# Streaming integration

This webOS app is a client for a media API that you own or are authorised to use. It does not include a content catalogue or stream source.

## Configure the app

Edit `webos-starter/js/config.js`:

- Set `apiBaseUrl` to the HTTPS base URL of your backend.
- Set `useDemoData` to `false`.

Do not put provider passwords, private API keys, or account tokens in this TV app. Keep provider credentials on your backend.

## Required backend endpoints

### `GET /catalog?type=all|movie|series`

Return either an array or an object containing `items`:

```json
{
  "items": [
    {
      "id": "asset-123",
      "title": "Example title",
      "type": "movie",
      "year": "2025",
      "genre": "Drama",
      "description": "Description"
    }
  ]
}
```

### `GET /search?q=example`

Return the same item shape.

### `GET /items/{id}/play`

Return a short-lived, authorised direct media URL:

```json
{
  "url": "https://media.example.com/path/stream.m3u8",
  "mimeType": "application/vnd.apple.mpegurl"
}
```

The URL must be playable by the TV and permitted for this app/user. The player accepts HTTP/HTTPS URLs; webOS TV supports HLS on-device. DRM-protected services must use their official supported app/SDK flow and cannot be made playable by extracting protected URLs.

## Backend requirements

- Serve the API over HTTPS.
- Enable CORS for the webOS app origin as required by your deployment.
- Return correct HTTP status codes and JSON error bodies such as `{"error":"Not authorised"}`.
- Return a stream URL that remains valid long enough for playback, or provide a refresh mechanism in your own backend.
- Use media codecs and containers supported by the target TV model.
- Keep private provider credentials server-side.

## Current status

The app now validates API responses and playback URLs, connects the selected catalogue item to the HTML video player, and displays useful playback errors. Real streaming still requires a configured authorised API and valid media source.
