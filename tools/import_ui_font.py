"""Pack the original desktop UI glyphs used by this component. Requires Python 3 and Pillow."""
import json
import re
import sys
from pathlib import Path

from PIL import Image


def import_font(source):
    project = Path(__file__).resolve().parents[1]
    resources = project / "src/main/resources"
    assets = resources / "assets/blocksurvivor"
    textures = assets / "textures/font"
    textures.mkdir(parents=True, exist_ok=True)
    (assets / "font").mkdir(exist_ok=True)

    # The generated game program contains both literal UTF-8 and escaped JSON text.
    characters = set()
    for path in (resources / "blocksurvivor/game").iterdir():
        if path.suffix in (".js", ".json"):
            data = path.read_text(encoding="utf-8")
            characters.update(ord(c) for c in data if 127 < ord(c) <= 65535)
            characters.update(int(n, 16) for n in re.findall(r"\\u([0-9a-fA-F]{4})", data))

    characters.update(range(33, 127))
    providers = [{"type": "space", "advances": {" ": 3}}]

    def bitmap(name, cells, columns):
        providers.append({"type": "bitmap", "file": "blocksurvivor:font/" + name + ".png",
                          "ascent": 7, "height": 8, "chars": [
                              "".join(cells[i:i + columns]).ljust(columns, "\0")
                              for i in range(0, len(cells), columns)]})

    pages = {}
    glyphs = []
    for code in sorted(characters):
        if code <= 32 or 0xd800 <= code <= 0xdfff:
            continue
        page, cell = divmod(code, 256)
        if page not in pages:
            path = source / ("glyph_%02X.png" % page)
            pages[page] = Image.open(path).convert("RGBA") if path.exists() else None
        if pages[page] is not None:
            x, y = (cell % 16) * 16, (cell // 16) * 16
            glyph = pages[page].crop((x, y, x + 16, y + 16))
            if glyph.getbbox():
                glyphs.append((chr(code), glyph))

    for start in range(0, len(glyphs), 2048):
        group = glyphs[start:start + 2048]
        name = "unicode_" + str(start // 2048)
        atlas = Image.new("RGBA", (512, 16 * ((len(group) + 31) // 32)))
        for i, (_, glyph) in enumerate(group):
            atlas.paste(glyph, ((i % 32) * 16, (i // 32) * 16))
        atlas.save(textures / (name + ".png"))
        bitmap(name, [c for c, _ in group], 32)

    providers.append({"type": "reference", "id": "minecraft:default"})
    (assets / "font/interface.json").write_text(
        json.dumps({"providers": providers}, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Imported %d desktop Unicode glyphs." % len(glyphs))


if __name__ == "__main__":
    import_font(Path(sys.argv[1]))
