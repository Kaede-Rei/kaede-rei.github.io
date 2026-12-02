"""Build the C11 fixtures using GCC and two existing upstream source trees"""
import argparse
import concurrent.futures
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent


def run(*args):
    subprocess.run([str(arg) for arg in args], check=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lvgl", type=Path, help="LVGL v8.3.11 checkout")
    parser.add_argument("--fatfs", type=Path, help="FatFs R0.15 directory containing ff.c")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="ec-notes-c-") as temp:
        build = Path(temp)
        warnings = ["-Wall", "-Wextra", "-Werror"]
        program = build / "bench.exe"
        run("gcc", "-std=c11", *warnings, HERE / "bench.c", "-o", program)
        run(program)
        if args.fatfs:
            fs = build / "fatfs"
            fs.mkdir()
            for name in ("ff.c", "ff.h", "diskio.h", "ffconf.h"):
                shutil.copy2(args.fatfs / name, fs)
            config = fs / "ffconf.h"
            source = config.read_text(encoding="ascii")
            for macro in ("FF_USE_MKFS", "FF_FS_NORTC"):
                source, count = re.subn(r"(#define\s+" + macro + r"\s+)0\b", r"\g<1>1", source)
                if count != 1:
                    raise ValueError(f"Expected stock FatFs R0.15 configuration for {macro}")
            config.write_text(source, encoding="ascii")
            program = build / "storage.exe"
            run("gcc", "-std=c11", "-I", fs, HERE / "storage.c", fs / "ff.c", "-o", program)
            run(program)
        if args.lvgl:
            lv = args.lvgl.resolve()
            sources = sorted((lv / "src").rglob("*.c"))
            if not sources:
                raise ValueError("LVGL src directory contains no C sources")
            options = ["-std=c11", "-DLV_CONF_SKIP", "-I", lv]

            def compile_one(item):
                number, source = item
                obj = build / f"lv_{number}.o"
                run("gcc", *options, "-c", source, "-o", obj)
                return obj

            with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
                objects = list(pool.map(compile_one, enumerate(sources)))
            rsp = build / "objects.rsp"
            rsp.write_text("\n".join(f'"{obj.as_posix()}"' for obj in objects), encoding="utf-8")
            program = build / "gui.exe"
            run("gcc", *options, *warnings, HERE / "gui.c", "@" + str(rsp), "-lm", "-o", program)
            run(program)


if __name__ == "__main__":
    main()
