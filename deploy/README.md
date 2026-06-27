# ej-fe — offline Docker deployment

Deploy the frontend to the isolated client server as a Docker image/container,
with no registry. Rationale: `docs/adr/0004-offline-docker-deployment.md`.

This is an **independent Compose project** (`name: ej-fe`). The browser calls the
backend API directly. The API URL is injected at container start from `APP_BASE_URL`
(ADR 0004 §5), falling back to the URL baked at build (`VITE_BASE_URL`); the FE
shares no network with the backend and a FE deploy cannot affect any other service.

## Files

| File | Runs on | Purpose |
|---|---|---|
| `package.sh` | build machine | build + tag + `docker save` + zstd + sha256 |
| `deploy.sh` | server | verify checksum → load → up → health-check → auto-rollback |
| `docker-compose.yml` | server | the FE service (tag read from `.env`) |
| `.env.example` | — | template; `deploy.sh` writes the live `.env` |

## 1. Build & package (build machine, has internet)

```bash
cd ej-fe/deploy
./package.sh 1.4.2 https://api.ej.example.id
# -> artifacts/ej-fe-1.4.2+<sha>.tar.zst  (+ .sha256)
```

`VITE_BASE_URL` is baked at build time as a fallback. To make ONE image serve any
environment (ADR 0004 §5), keep it generic and instead set `APP_BASE_URL` in the
server's `.env`: `docker-entrypoint.sh` substitutes it into `config.js` at start
(precedence `APP_BASE_URL` > `VITE_BASE_URL`).

## 2. Transfer to the server (resumable)

Copy via AnyDesk to the jump PC, then from the PC over SSH:

```bash
rsync -avz --partial --append-verify \
  artifacts/ej-fe-1.4.2+<sha>.tar.zst \
  artifacts/ej-fe-1.4.2+<sha>.tar.zst.sha256 \
  user@server:/opt/ej-fe/deploy/artifacts/
```

`--partial --append-verify` resumes instead of restarting if the link drops.

## 3. Deploy (server)

```bash
cd /opt/ej-fe/deploy
./deploy.sh artifacts/ej-fe-1.4.2+<sha>.tar.zst
```

It verifies the checksum, `docker load`s the image, brings up **only** `ej-fe`,
and waits for it to report healthy. If it never goes healthy it **rolls back to
the previous tag automatically**. Old images are pruned, keeping the last 3 for
instant rollback.

## Rollback

```bash
./deploy.sh --rollback                 # previous tag
./deploy.sh --rollback 1.4.1+99ffee1   # a specific loaded tag
```

Rollback re-uses an image already on the host — no transfer.

## Notes / follow-ups

- Server needs: `docker` (compose v2), `zstd`, `sha256sum`.
- First-ever deploy has no previous tag, so auto-rollback can't trigger — verify
  it by hand that first time.
- `.dockerignore` (`node_modules`, `build`, `.git`) keeps the build context small.
- Runtime env injection (ADR 0004 §5) is wired: set `APP_BASE_URL` at deploy and
  one image serves any environment (no rebuild per environment).
