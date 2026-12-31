"""Keep the blocks every page shares (head, header, footer) identical.

index.html is the source. A block sits between <!-- shared:NAME --> and <!-- /shared:NAME -->.
Without arguments the blocks are copied into the other pages; --check only reports a drift.
"""

import re
import sys
from pathlib import Path

BLOCK = re.compile(r"<!-- shared:(\w+) -->.*?<!-- /shared:\1 -->", re.S)

root = Path.cwd()
source = {m[1]: m[0] for m in BLOCK.finditer((root / "index.html").read_text())}
drift = []
for page in sorted(root.rglob("*.html")):
    text = page.read_text()
    found = [m[1] for m in BLOCK.finditer(text)]
    if found != list(source):
        sys.exit(f"{page.relative_to(root)}: has blocks {found}, wants {list(source)}")
    synced = BLOCK.sub(lambda m: source[m[1]], text)
    if synced != text:
        drift.append(str(page.relative_to(root)))
        if "--check" not in sys.argv:
            page.write_text(synced)

print("synced:" if "--check" not in sys.argv else "drifted:", ", ".join(drift) or "nothing")
sys.exit(bool(drift) and "--check" in sys.argv)
