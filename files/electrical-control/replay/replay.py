"""Replay the synthetic wheel trace in source-clock order (Python 3)"""
import csv
from pathlib import Path

CLOCK_MODULUS = 2**32


def elapsed_ms(end, start):
    return (end - start) % CLOCK_MODULUS


def replay(path):
    distance_m = 0.0
    previous = None
    ages = []
    missing = 0
    duplicates = 0
    with path.open(encoding="utf-8", newline="") as stream:
        for row in csv.DictReader(stream):
            sequence = int(row["sequence"])
            sample = int(row["sample_tick_ms"])
            received = int(row["receive_tick_ms"])
            speed = float(row["speed_m_s"])
            age = elapsed_ms(received, sample)
            if previous is not None:
                last_sequence, last_sample, last_speed = previous
                if sequence == last_sequence:
                    duplicates += 1
                    print(f"{sequence} repeat  age={age:2d} ms  x={distance_m:.3f} m")
                    continue
                if sequence < last_sequence:
                    raise ValueError("This fixture requires ascending sequence numbers")
                missing += sequence - last_sequence - 1
                dt_s = elapsed_ms(sample, last_sample) / 1000.0
                distance_m += 0.5 * (last_speed + speed) * dt_s
            ages.append(age)
            previous = sequence, sample, speed
            print(f"{sequence} sample  age={age:2d} ms  x={distance_m:.3f} m")
    return distance_m, ages, duplicates, missing


if __name__ == "__main__":
    from math import isclose

    result, ages, duplicates, missing = replay(Path(__file__).with_name("wheel.csv"))
    print(f"fresh={len(ages)} repeat={duplicates} missing={missing} "
          f"mean_age={sum(ages) / len(ages):.1f} ms")
    assert isclose(result, 0.012, abs_tol=1e-12)
    assert ages == [2, 3, 5, 5, 3] and duplicates == missing == 1
