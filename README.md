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
The contact form delivers submissions through a local relay to the private
RAUM5 Matrix room. Configure `CONTACT_RELAY_SOCKET` with the absolute path of
the relay's Unix socket in the protected server-side runtime environment; never
put Matrix credentials or room IDs in Studio, this repository, or the client
bundle. The relay is solely responsible for authenticating to Matrix and
selecting the fixed contact room.

Studio checks `GET /v1/health` on the same socket before displaying the form.
The relay must return HTTP 200 with `{"ready":true,"encrypted":true}` only when
the dedicated sender, encrypted room, and key distribution are ready; all other
responses keep the form unavailable.

Mount the directory containing the relay socket read-only into Studio. Restrict
the socket to a dedicated group that includes only the relay and Studio
container, and do not expose a TCP port. The relay contract is `POST /v1/contact`
with JSON `{name, company, email, message, introCall}` and an `Idempotency-Key`
header. It returns HTTP 202 with `{"accepted":true,"encrypted":true}` only after the
relay confirms Matrix accepted an `m.room.encrypted` event; Studio fails closed
if encryption is not explicitly confirmed. The relay must deduplicate repeated
idempotency keys and never fall back to plaintext. Use an invite-only,
end-to-end-encrypted room and verify its members and key distribution before
enabling delivery.

The contact endpoint validates fields and size, has an in-memory per-IP limit
of five submissions per 15 minutes, bounds relay request timeouts/retries, and
does not log submitted content. It retries transient relay failures at most once
with the same idempotency key and a five-second timeout per attempt. Its
`X-Real-IP` rate-limit key is held only as a
pseudonymous hash in process memory; the reverse proxy must overwrite this
header with the actual client address. Rate limiting is per process and is
cleared on restart. The Matrix room retains submitted data according to its
homeserver and room settings; confirm those settings and authorized room
members before production use.

The Docker build context uses an allowlist and excludes environment files,
keys, certificates, secret directories and archives. CI checks the context
and image layers with synthetic canaries; this is not a general scanner for
unknown secrets embedded in permitted source files.
