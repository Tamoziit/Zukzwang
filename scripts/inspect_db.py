import json
import os
import sqlite3
import subprocess
import sys
import tempfile

PACKAGE = "com.insanely_tamojit.Zukzwang"
REMOTE_DB = "files/SQLite/ExpoSQLiteStorage"


def pull_db(dest_path: str) -> None:
    cmd = ["adb", "exec-out", f"run-as {PACKAGE} cat {REMOTE_DB}"]
    result = subprocess.run(cmd, capture_output=True)
    if result.returncode != 0 or not result.stdout:
        err = result.stderr.decode(errors="replace").strip()
        raise RuntimeError(f"Failed to pull DB via adb: {err or 'empty output'}")
    with open(dest_path, "wb") as f:
        f.write(result.stdout)


def format_value(val):
    if isinstance(val, str):
        try:
            return json.loads(val)
        except json.JSONDecodeError:
            return val
    return val


def main() -> int:
    fd, tmp_path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    try:
        pull_db(tmp_path)
        conn = sqlite3.connect(tmp_path)
        tables = [
            row[0]
            for row in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
            ).fetchall()
        ]
        if not tables:
            print("No tables found in database.")
            return 0

        for table in tables:
            print(f"=== {table} ===")
            rows = conn.execute(f'SELECT * FROM "{table}"').fetchall()
            if not rows:
                print("(empty)")
                continue
            for row in rows:
                formatted = [format_value(col) for col in row]
                print(json.dumps(formatted, indent=2, ensure_ascii=False))
        conn.close()
        return 0
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


if __name__ == "__main__":
    raise SystemExit(main())
