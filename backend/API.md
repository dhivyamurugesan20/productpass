# ProductPass Backend API Reference

Base URL (local demo): `http://127.0.0.1:4000` (proxied at `/api` via `backend/vite.bridge.config.mjs`).

> Local demo only: API endpoints do not enforce authentication. Do not expose directly to untrusted networks.

## Endpoints

### `GET /api/state`

Loads the current persisted application state and optimistic-locking version number.

**Response (`200 OK`)**

```json
{
  "version": 1,
  "state": {
    "users": [],
    "products": [],
    "serviceRecords": [],
    "transfers": [],
    "notifications": [],
    "categories": [],
    "verificationLogs": []
  }
}
```

When no data has been saved yet, `version` is `0` and `state` is `{}`.

---

### `PUT /api/state?version={currentVersion}`

Replaces the persisted application state if the supplied `version` matches the server's current version.

**Query Parameters**

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `version` | `long` | Yes | Last version returned by `GET /api/state` or a prior `PUT`. |

**Request Body**

A JSON object mapping each collection name to an array of record objects containing an `id` field.

**Responses**

- `200 OK`: `{ "version": 2 }`
- `409 Conflict`: `{ "error": "Data changed. Reload." }` (optimistic lock mismatch)

## Configuration

| Property / Env Var | Default | Description |
| --- | --- | --- |
| `server.port` | `4000` | HTTP server port |
| `server.address` | `127.0.0.1` | Bound host interface |
| `DB_PASSWORD` | `root` | MySQL password for `root` user |
