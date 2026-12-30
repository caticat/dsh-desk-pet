"""Package the first 500 ms of long, already rendered sheets. Requires Pillow."""
from pathlib import Path
from PIL import Image

assets = Path(__file__).resolve().parents[1] / "assets"
output = assets / "recorded"
output.mkdir(exist_ok=True)
for source in (assets / "skins" / "deepseek-live2d").glob("*.webp"):
    with Image.open(source) as image:
        if image.width != 2880 or image.height < 768:
            continue
        row = image.crop((0, 0, 2880, 192))
        target = output / (source.stem + ".intro.webp")
        row.save(target, lossless=True)
        with Image.open(target) as intro:
            assert row.convert("RGBa").tobytes() == intro.convert("RGBa").tobytes(), source
