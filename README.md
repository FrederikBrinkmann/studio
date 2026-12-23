# RAUM5 Studio

## Container image

Pull requests to `main` build the image and run the contact and homepage tests.
After a push to `main`, the same checks run before GitHub Actions publishes
`ghcr.io/frederikbrinkmann/studio:main` and
`ghcr.io/frederikbrinkmann/studio:sha-<full-commit-sha>`. The image digest is
recorded in the workflow summary. GHCR tags can be moved; use the
`ghcr.io/frederikbrinkmann/studio@sha256:...` digest for an immutable deployment
and rollback reference. A signed build-provenance attestation is published
before the `main` tag is updated.

The server-side updater can watch `main`, resolve its digest, and pull and
deploy that exact digest after its own checks. The container listens on port
3000 and `GET /` is the readiness check. Publishing does not deploy to the
server. For anonymous pulls, a package administrator must explicitly make the
GHCR package public; repository visibility alone does not guarantee this.
The contact form delivers submissions as e-mail through a local relay on the
server. The relay (`raum5-contact-relay.service`, not part of this repository)
re-validates each submission and sends it through the Resend e-mail API to the
two RAUM5 addresses published in the privacy notice, with the submitter's
address as `Reply-To`. Configure `CONTACT_RELAY_SOCKET` with the absolute path
of the relay's Unix socket; never put the Resend API key, sender or recipient
configuration in Studio, this repository, or the client bundle. Studio only
knows the socket path.

Relay contract (HTTP over the Unix socket):

- `GET /v1/health` returns HTTP 200 with `{"ready":true}` only when delivery is
  enabled and the relay's configuration and API key are valid. Any other status
  or body (including a timeout or an unreachable socket) keeps the form
  unavailable; `GET /api/contact` then answers 503 `{"available":false}`.
- `POST /v1/contact` takes JSON `{name, company, email, message, introCall}`
  and an `Idempotency-Key` header (a UUID). It returns HTTP 202 with
  `{"accepted":true}` only after Resend accepted the e-mail. Studio fails
  closed on any other response. 5xx responses (for example 502 when Resend
  fails) are retried once with the same key; 4xx responses (400 invalid input,
  422 key reused with different data, 429 relay rate limit) are not retried.
  The relay deduplicates keys for 24 hours and forwards the key to Resend as
  its idempotency key, so a retry never sends a second e-mail.

The e-mail is not end-to-end encrypted; transport uses HTTPS to Resend and TLS
between mail servers where supported. Update the privacy notice
(`src/app/datenschutz/page.tsx`, section 4) whenever the provider, recipients,
sending region or retention change.

Server setup: the relay listens only on the socket in `/run/raum5-contact`
(directory mode 0750, socket mode 0660, owner and group `raum5-contact`,
GID 64010) and exposes no TCP port. Mount that directory read-only into the
Studio container and add the group, for example in Compose:

```yaml
group_add: ["64010"]
volumes:
  - /run/raum5-contact:/run/raum5-contact:ro
environment:
  CONTACT_RELAY_SOCKET: /run/raum5-contact/relay.sock
```

The contact endpoint validates fields and size, has an in-memory per-IP limit
of five submissions per 15 minutes, bounds relay request timeouts/retries, and
does not log submitted content. It retries transient relay failures at most once
with the same idempotency key and a five-second timeout per attempt. Its
`X-Real-IP` rate-limit key is held only as a
pseudonymous hash in process memory; the reverse proxy must overwrite this
header with the actual client address. Rate limiting is per process and is
cleared on restart. The relay additionally applies a global hourly and daily
send limit.

The Docker build context uses an allowlist and excludes environment files,
keys, certificates, secret directories and archives. CI checks the context
and image layers with synthetic canaries; this is not a general scanner for
unknown secrets embedded in permitted source files.
