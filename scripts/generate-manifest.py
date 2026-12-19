#!/usr/bin/env python3
"""
自动扫描 audio/ 目录并生成 audio-manifest.json（《自然拼读进阶训练营 · Level 5–7》独立音频站）。

命名规则（兼容大小写与空格/下划线，支持 .mp3 / .m4a / .wav / .ogg / .aac，优先 .mp3）：
  - Level 5: a_e1..3, i_e1..3, o_e1..3, u_e1..3
  - Level 6: ai ay1..3, ee ea1..3, oa ow1..3, igh y1..3, oo长1..3, oo短1..3
  - Level 7: ar1..3, or1..3, er1..3, ir1..3, ur1..3
  数字含义: 1 = 单词和读音, 2 = 开口说句子, 3 = 单词小火车
"""

import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "audio"
MANIFEST_PATH = ROOT / "audio-manifest.json"

EXT_PRIORITY = {".mp3": 1, ".m4a": 2, ".aac": 3, ".ogg": 4, ".wav": 5}

# Exact 15-day curriculum definitions & accepted normalized filename prefixes
DAYS = [
    {"day": 1,  "key": "a_e",      "level": "L5", "pattern": "a_e",      "aliases": ["a_e", "ae"]},
    {"day": 2,  "key": "i_e",      "level": "L5", "pattern": "i_e",      "aliases": ["i_e", "ie"]},
    {"day": 3,  "key": "o_e",      "level": "L5", "pattern": "o_e",      "aliases": ["o_e", "oe"]},
    {"day": 4,  "key": "u_e",      "level": "L5", "pattern": "u_e",      "aliases": ["u_e", "ue"]},
    {"day": 5,  "key": "ai_ay",    "level": "L6", "pattern": "ai / ay",  "aliases": ["aiay", "ai_ay"]},
    {"day": 6,  "key": "ee_ea",    "level": "L6", "pattern": "ee / ea",  "aliases": ["eeea", "ee_ea"]},
    {"day": 7,  "key": "oa_ow",    "level": "L6", "pattern": "oa / ow",  "aliases": ["oaow", "oa_ow"]},
    {"day": 8,  "key": "igh_y",    "level": "L6", "pattern": "igh / y",  "aliases": ["ighy", "igh_y"]},
    {"day": 9,  "key": "oo_long",  "level": "L6", "pattern": "oo (长音)", "aliases": ["oo长", "oolong", "oo_long", "longoo"]},
    {"day": 10, "key": "oo_short", "level": "L6", "pattern": "oo (短音)", "aliases": ["oo短", "ooshort", "oo_short", "shortoo"]},
    {"day": 11, "key": "ar",       "level": "L7", "pattern": "ar",       "aliases": ["ar"]},
    {"day": 12, "key": "or",       "level": "L7", "pattern": "or",       "aliases": ["or"]},
    {"day": 13, "key": "er",       "level": "L7", "pattern": "er",       "aliases": ["er"]},
    {"day": 14, "key": "ir",       "level": "L7", "pattern": "ir",       "aliases": ["ir"]},
    {"day": 15, "key": "ur",       "level": "L7", "pattern": "ur",       "aliases": ["ur"]},
]

ALIAS_TO_KEY = {}
for d in DAYS:
    for a in d["aliases"]:
        ALIAS_TO_KEY[a] = d["key"]


def normalize_stem(stem: str):
    """Parse '<prefix><slot>' where slot is 1, 2, or 3."""
    s = stem.strip().lower()
    m = re.match(r"^(.+?)([123])$", s)
    if not m:
        return None, None
    raw_prefix, slot = m.group(1), m.group(2)
    # Keep underscore for a_e/i_e/o_e/u_e, collapse spaces/hyphens/slashes
    compact = re.sub(r"[\s\-/]+", "", raw_prefix)
    if compact in ALIAS_TO_KEY:
        return ALIAS_TO_KEY[compact], slot
    no_under = compact.replace("_", "")
    if no_under in ALIAS_TO_KEY:
        return ALIAS_TO_KEY[no_under], slot
    return None, None


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    days_map = {d["key"]: {"1": None, "2": None, "3": None} for d in DAYS}
    chosen_prio = {}
    warnings = []

    for entry in sorted(AUDIO_DIR.iterdir()):
        if not entry.is_file():
            continue
        ext = entry.suffix.lower()
        if ext not in EXT_PRIORITY:
            warnings.append(f"[忽略非音频文件] {entry.name}")
            continue
        key, slot = normalize_stem(entry.stem)
        if not key:
            warnings.append(f"[命名不规范] {entry.name}（未匹配任何 15 天规则 + 1/2/3）")
            continue

        rel_encoded = f"audio/{quote(entry.name)}"
        pair = (key, slot)
        prio = EXT_PRIORITY[ext]
        if pair in chosen_prio:
            old_prio, old_name = chosen_prio[pair]
            if prio < old_prio:
                warnings.append(f"[重复替换] {key}{slot}: 使用更优先格式 {entry.name} 替代 {old_name}")
                days_map[key][slot] = rel_encoded
                chosen_prio[pair] = (prio, entry.name)
            else:
                warnings.append(f"[重复跳过] {key}{slot}: 已存在 {old_name}，跳过 {entry.name}")
        else:
            days_map[key][slot] = rel_encoded
            chosen_prio[pair] = (prio, entry.name)

    matched_count = sum(1 for k in days_map for s in ("1", "2", "3") if days_map[k][s])
    missing = [f"{d['key']}{s}" for d in DAYS for s in ("1", "2", "3") if not days_map[d["key"]][s]]

    manifest = {
        "title": "自然拼读进阶训练营 · 快乐听",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalSlots": len(DAYS) * 3,
        "availableSlots": matched_count,
        "days": days_map,
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Manifest generated: {matched_count}/{len(DAYS) * 3} audio slots matched.")
    if missing:
        print(f"Missing ({len(missing)}): {', '.join(missing)}")
    if warnings:
        print("Warnings:")
        for w in warnings:
            print("  " + w)


if __name__ == "__main__":
    main()
