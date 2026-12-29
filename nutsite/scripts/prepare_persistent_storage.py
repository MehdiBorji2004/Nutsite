#!/usr/bin/env python3
"""Initialize a mounted persistent volume with the project's existing SQLite DB and media.

Safe to run on every release: an existing persistent database is never overwritten,
and existing media files are never replaced.
"""
from __future__ import annotations

import os
import shutil
import sqlite3
import sys
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[1]
SOURCE_DB = BASE_DIR / "db.sqlite3"
SOURCE_MEDIA = BASE_DIR / "media"


def validate_sqlite(path: Path) -> None:
    connection = sqlite3.connect(str(path))
    try:
        result = connection.execute("PRAGMA integrity_check").fetchone()
        if not result or result[0] != "ok":
            raise RuntimeError(f"SQLite integrity check failed for {path}: {result}")
    finally:
        connection.close()


def initialize_database(destination: Path) -> str:
    if destination.exists():
        validate_sqlite(destination)
        return "kept existing persistent database"

    if not SOURCE_DB.is_file():
        raise FileNotFoundError(
            f"Persistent database does not exist and source DB is missing: {SOURCE_DB}"
        )

    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = destination.with_name(destination.name + ".initializing")
    if temporary.exists():
        temporary.unlink()

    try:
        shutil.copy2(SOURCE_DB, temporary)
        validate_sqlite(temporary)
        os.replace(temporary, destination)
    finally:
        if temporary.exists():
            temporary.unlink()

    return "copied bundled database to persistent storage"


def initialize_media(destination: Path) -> str:
    destination.mkdir(parents=True, exist_ok=True)
    copied = 0

    if SOURCE_MEDIA.is_dir():
        for source in SOURCE_MEDIA.rglob("*"):
            if not source.is_file():
                continue
            relative = source.relative_to(SOURCE_MEDIA)
            target = destination / relative
            if target.exists():
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
            copied += 1

    return f"copied {copied} missing media file(s); existing files were preserved"


def main() -> int:
    db_value = os.environ.get("DB_PATH")
    media_value = os.environ.get("MEDIA_ROOT")

    if not db_value or not media_value:
        print("Set both DB_PATH and MEDIA_ROOT to paths on the mounted persistent disk.", file=sys.stderr)
        return 2

    database = Path(db_value).expanduser()
    media = Path(media_value).expanduser()

    try:
        print(f"Database: {initialize_database(database)}")
        print(f"Media: {initialize_media(media)}")
    except Exception as error:
        print(f"Persistent storage initialization failed: {error}", file=sys.stderr)
        return 1

    print("Persistent storage is ready.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
