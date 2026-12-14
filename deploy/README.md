# Deployment

Unas UI Storybook is served at **https://unas-ui.damien.pw** as the independent Compose service
`unas-ui-storybook`. It reuses the existing shared Traefik reverse proxy on the Docker network
`hellix_hellix` and the existing `letsencrypt` certificate resolver; it does not run its own
reverse proxy or open any public port.

## Architecture

```text
GitHub Actions (push to main)
  ├─ validate library + Storybook build
  ├─ build image → ghcr.io/mariusdamien/unas-ui-storybook:sha-<commit>
  └─ restricted SSH → receiver.py → release-up.sh → docker compose up --wait
                                                   └─ Traefik → https://unas-ui.damien.pw
```

On the VPS (`/home/deploy/unas-ui-storybook/`):

| Path                         | Role                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `compose.yaml`               | Server-owned Compose definition (Traefik labels, read-only rootfs, limits, healthcheck).                     |
| `release-up.sh`              | Server-owned activation script; validates SHA, pulls image, activates Compose, restores previous on failure. |
| `.ci/receiver.py`            | Forced-command SSH receiver (Python isolated mode); accepts only deploy/rollback/status commands.            |
| `releases/<sha>/release.env` | Release metadata (`UNAS_UI_IMAGE`, `UNAS_UI_RELEASE`).                                                       |
| `current` / `previous`       | Symlinks used as the active and rollback release pointers.                                                   |

The container runs as UID 101 with a read-only root filesystem, small writable tmpfs mounts,
`no-new-privileges`, all capabilities dropped, and memory/CPU/PID limits. Only static files are
served; the Storybook development server is never used in production.

## CI/CD

- `.github/workflows/ci.yml` runs on push and pull requests without secrets: formatting, lint,
  type-check, tests, library build, consumer smoke test, Storybook build, tarball packing, and a
  Docker image build with a read-only container health smoke test. Pull requests never touch the VPS.
- `.github/workflows/storybook-deploy.yml` runs on pushes to `main` (and manual dispatch):
  validates, builds and pushes the SHA-tagged image to GHCR, deploys via the restricted SSH key,
  verifies `https://unas-ui.damien.pw/healthz`, and rolls back automatically if the public
  healthcheck fails.

Repository configuration:

| Name                         | Kind     | Purpose                                                       |
| ---------------------------- | -------- | ------------------------------------------------------------- |
| `UNAS_UI_DEPLOY_SSH_KEY`     | Secret   | Dedicated private key restricted to `receiver.py` on the VPS. |
| `UNAS_UI_DEPLOY_KNOWN_HOSTS` | Secret   | Pinned VPS SSH host key (strict host checking).               |
| `UNAS_UI_DEPLOY_HOST`        | Variable | SSH destination (`deploy@<vps-host>`).                        |

Secrets are written to a temporary directory with mode 700/600 for the job and removed
afterwards. The deploy job only runs for `refs/heads/main`.

## Manual operation and rollback

The restricted receiver accepts only:

```bash
ssh -i <deploy-key> "$UNAS_UI_DEPLOY_HOST" "unas-ui-storybook status"
ssh -i <deploy-key> "$UNAS_UI_DEPLOY_HOST" "unas-ui-storybook deploy <40-char-sha>"
ssh -i <deploy-key> "$UNAS_UI_DEPLOY_HOST" "unas-ui-storybook rollback"
```

`release-up.sh` keeps the previous healthy release in `previous`; `rollback` reactivates it. If
the local healthcheck fails during an activation, the script restores the previous release
automatically. The CI deploy job triggers `rollback` if the public HTTPS healthcheck fails.

To redeploy a specific validated commit, you can either re-run the workflow manually or call
`unas-ui-storybook deploy <sha>` with the immutable GHCR `sha-<commit>` image.
