#!/usr/bin/env python3
"""Writes src/lib/sv/guide/zh-hant.json: the guides' and intro's Simplified Chinese in Traditional Chinese.

Run after changing Chinese text in src/lib/sv/guide or IntroPage.svelte (pip install opencc-python-reimplemented).
"""
import json, re
from pathlib import Path
from opencc import OpenCC

root = Path(__file__).resolve().parents[1]
convert = OpenCC('s2twp').convert
texts = {}
for path in sorted((root / 'src/lib/sv/guide').glob('*.*')) + [root / 'src/lib/sv/IntroPage.svelte']:
    if path.suffix not in ('.ts', '.svelte'): continue
    for value in re.findall(r"\bzh: '((?:[^'\\]|\\.)*)'", path.read_text()):
        text = value.replace("\\'", "'")
        texts[text] = convert(text).replace('“', '「').replace('”', '」')
(root / 'src/lib/sv/guide/zh-hant.json').write_text(json.dumps(texts, ensure_ascii=False, indent=2) + '\n')
print(len(texts), 'strings')
