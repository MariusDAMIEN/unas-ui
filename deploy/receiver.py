#!/usr/bin/env python3
"""Restricted SSH forced-command receiver for Unas UI Storybook deployments.

Run with Python isolated mode (-I) from a dedicated authorized_keys entry:
    restrict,command="/usr/bin/python3 -I /home/deploy/unas-ui-storybook/.ci/receiver.py" ssh-ed25519 ...

Accepted commands:
    unas-ui-storybook deploy <40-hex-commit-sha>
    unas-ui-storybook rollback
    unas-ui-storybook status

The receiver never executes code or commands from the client: it validates the
commit SHA and invokes the server-owned release-up.sh script.
"""

from __future__ import annotations

import fcntl
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path("/home/deploy/unas-ui-storybook")
RELEASE_UP = ROOT / "release-up.sh"
LOCK = ROOT / ".deploy.lock"
RELEASES = ROOT / "releases"
SHA_RE = re.compile(r"^[0-9a-f]{40}$")
COMMAND_RE = re.compile(r"^unas-ui-storybook (deploy ([0-9a-f]{40})|rollback|status)$")


def run_release_up(sha: str) -> int:
    if not SHA_RE.fullmatch(sha):
        print("Invalid release SHA", file=sys.stderr)
        return 2
    env = {
        "PATH": "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
        "HOME": "/home/deploy",
        "LANG": "C.UTF-8",
    }
    result = subprocess.run(
        ["/bin/bash", str(RELEASE_UP), sha],
        cwd=str(ROOT),
        env=env,
        stdin=subprocess.DEVNULL,
        check=False,
    )
    return result.returncode


def read_link(name: str) -> str | None:
    link = ROOT / name
    try:
        target = link.resolve(strict=True)
    except (FileNotFoundError, OSError):
        return None
    if target.parent != RELEASES:
        return None
    release = target.name
    return release if SHA_RE.fullmatch(release) else None


def print_status() -> int:
    current = read_link("current")
    previous = read_link("previous")
    print(f"current={current or 'none'}")
    print(f"previous={previous or 'none'}")
    if current:
        env_file = RELEASES / current / "release.env"
        if env_file.is_file():
            for line in env_file.read_text(encoding="utf-8").splitlines():
                if line.startswith("UNAS_UI_RELEASE=") or line.startswith("UNAS_UI_IMAGE="):
                    print(line)
    return 0


def main() -> int:
    command = os.environ.get("SSH_ORIGINAL_COMMAND", "").strip()
    match = COMMAND_RE.fullmatch(command)
    if not match:
        print("Command not allowed.", file=sys.stderr)
        return 2

    action = match.group(1)
    if action == "status":
        return print_status()

    ROOT.mkdir(parents=True, exist_ok=True)
    with LOCK.open("a+") as lock_file:
        fcntl.flock(lock_file.fileno(), fcntl.LOCK_EX)
        if action == "rollback":
            target = read_link("previous")
            if not target:
                print("No previous release available for rollback.", file=sys.stderr)
                return 1
            print(f"Rolling back to {target}")
            return run_release_up(target)
        sha = match.group(2)
        assert sha is not None
        print(f"Deploying {sha}")
        return run_release_up(sha)


if __name__ == "__main__":
    sys.exit(main())
