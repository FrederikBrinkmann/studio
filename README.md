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
Production deployment remains blocked until SMTP authentication is fixed and
verified. No server credentials belong in this repository.

The Docker build context uses an allowlist and excludes environment files,
keys, certificates, secret directories and archives. CI checks the context
and image layers with synthetic canaries; this is not a general scanner for
unknown secrets embedded in permitted source files.
