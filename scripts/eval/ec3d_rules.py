"""Đo độ chính xác của vài luật form GymCoach trên dữ liệu EC3D (3D, BODY_25, z hướng lên).

Mỗi rep được gán một giá trị đo cho từng luật, lấy ở pha đáy (min/max theo luật).
AUC đo khả năng tách rep lỗi khỏi rep đúng. Ngưỡng đối chiếu là ngưỡng hiện có trong
src/lib/pose/exercises/*.ts, nên thấy được luật nào đang đặt sai ngưỡng.
"""
import pickle
import sys
import warnings
from collections import defaultdict

import numpy as np
from sklearn.metrics import roc_auc_score

NOSE, NECK, RSHO, LSHO, MIDHIP, RHIP, RKNEE, RANK, LHIP, LKNEE, LANK = 0, 1, 2, 5, 8, 9, 10, 11, 12, 13, 14
UP = np.array([0.0, 0.0, 1.0])


class _NumpyOnly(pickle.Unpickler):
    _ALLOWED = {("numpy.core.multiarray", "_reconstruct"), ("numpy._core.multiarray", "_reconstruct"),
                ("numpy", "ndarray"), ("numpy", "dtype")}

    def find_class(self, module, name):
        if (module, name) not in self._ALLOWED:
            raise pickle.UnpicklingError(f"blocked {module}.{name}")
        if name == "_reconstruct":
            from numpy.core import multiarray
            return multiarray._reconstruct
        return getattr(np, name)


# Mã nhãn lỗi trong file (trường thứ ba). Ánh xạ theo cách liftsense đọc từ bảng 1 của bài báo.
CODE = {
    "SQUAT": {"1": "correct", "2": "feet_too_wide", "3": "knees_inward", "4": "not_low_enough", "5": "front_bent"},
    "Plank": {"1": "correct", "7": "arched_back", "8": "hunch_back"},
}


def angle(a, b, c):
    u, v = a - b, c - b
    cos = np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9)
    return np.degrees(np.arccos(np.clip(cos, -1, 1)))


def load(path):
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", DeprecationWarning)
        with open(path, "rb") as fh:
            d = _NumpyOnly(fh).load()
    poses = np.transpose(d["poses"], (0, 2, 1)).astype(np.float64)  # (N, 25, 3)
    lab = d["labels"]
    groups = defaultdict(list)
    for i, r in enumerate(lab):
        groups[("|".join(str(x) for x in r[:4]))].append(i)
    out = []
    for k, idx in groups.items():
        idx = sorted(idx, key=lambda i: int(lab[i, 4]))
        ex, subj, err, rep = k.split("|")
        out.append((ex, err, subj, int(rep), poses[idx]))
    return out


def squat_metrics(seq):
    """Trả về (độ nghiêng thân lúc thấp nhất, tỉ lệ gối/mắt cá lúc thấp nhất, góc gối nhỏ nhất)."""
    lean, kratio, knee = [], [], []
    for p in seq:
        torso = p[NECK] - p[MIDHIP]
        lean.append(np.degrees(np.arccos(np.clip(np.dot(torso, UP) / np.linalg.norm(torso), -1, 1))))
        lat = p[RHIP] - p[LHIP]
        lat[2] = 0
        lat /= np.linalg.norm(lat) + 1e-9
        knee_gap = abs(np.dot(p[RKNEE] - p[LKNEE], lat))
        ankle_gap = abs(np.dot(p[RANK] - p[LANK], lat)) + 1e-9
        kratio.append(knee_gap / ankle_gap)
        knee.append(angle(p[RHIP], p[RKNEE], p[RANK]))
    low = int(np.argmin(knee))
    return lean[low], kratio[low], min(knee)


def plank_metrics(seq):
    """Độ lệch góc vai-hông-mắt cá khỏi 180°, lấy lớn nhất trong rep."""
    dev = []
    for p in seq:
        a = angle(p[RSHO], p[RHIP], p[RANK])
        dev.append(abs(180 - a))
    return max(dev)


def auc_and_rates(pos, neg, thr, higher_is_bad):
    y = np.r_[np.ones(len(pos)), np.zeros(len(neg))]
    s = np.r_[pos, neg]
    auc = roc_auc_score(y, s) if higher_is_bad else roc_auc_score(y, -s)
    flag = (lambda v: v > thr) if higher_is_bad else (lambda v: v < thr)
    recall = float(np.mean([flag(v) for v in pos])) if len(pos) else float("nan")
    fpr = float(np.mean([flag(v) for v in neg])) if len(neg) else float("nan")
    return auc, recall, fpr, len(pos), len(neg)


def main(path):
    seqs = load(path)
    print("sequences:", len(seqs))
    rows = defaultdict(lambda: defaultdict(list))
    for ex, err, subj, rep, p in seqs:
        if ex == "SQUAT":
            lean, kr, kn = squat_metrics(p)
            label = CODE["SQUAT"].get(err)
            if label is None:
                continue
            rows[("squat", "torso_lean")][label].append(lean)
            rows[("squat", "knee_gap_ratio")][label].append(kr)
            rows[("squat", "knee_min_angle")][label].append(kn)
        elif ex == "Plank":
            label = CODE["Plank"].get(err)
            if label is None:
                continue
            rows[("plank", "hip_dev")][label].append(plank_metrics(p))

    # Ngưỡng hiện có trong GymCoach (src/lib/pose/exercises/squat.ts, plank.ts)
    checks = [
        ("squat", "torso_lean", 50.0, True, "correct", ["hunch_back", "front_bent"]),
        ("squat", "knee_gap_ratio", 0.75, False, "correct", ["knees_inward"]),
        ("squat", "knee_min_angle", 100.0, True, "correct", ["not_low_enough"]),
        ("plank", "hip_dev", 15.0, True, "correct", ["arched_back", "hunch_back"]),
    ]
    for ex, metric, thr, higher_bad, good, bads in checks:
        d = rows[(ex, metric)]
        neg = d.get(good, [])
        for bad in bads:
            pos = d.get(bad, [])
            if not pos or not neg:
                print(f"{ex}.{metric} vs {bad}: không đủ dữ liệu")
                continue
            auc, rec, fpr, npos, nneg = auc_and_rates(np.array(pos), np.array(neg), thr, higher_bad)
            print(f"{ex}.{metric} (ngưỡng {thr}) | {bad} vs {good}: AUC={auc:.2f} "
                  f"bắt được={rec:.2f} báo nhầm={fpr:.2f} (n_lỗi={npos}, n_đúng={nneg})")
    print("\nPhân bố giá trị trung vị theo nhãn:")
    for key, d in rows.items():
        for label, vals in d.items():
            print(f"  {key[0]}.{key[1]:<15} {label:<16} median={np.median(vals):.2f} n={len(vals)}")


if __name__ == "__main__":
    main(sys.argv[1])
