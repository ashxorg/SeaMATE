import string
import zlib

def _encode_64(b: bytearray) -> str:
    """Encode bytes using PlantUML's specific base64 variant."""
    chars = string.digits + string.ascii_uppercase + string.ascii_lowercase + "-_"
    res = ""
    for i in range(0, len(b), 3):
        if i + 2 == len(b):
            res += chars[b[i] >> 2]
            res += chars[((b[i] & 0x3) << 4) | (b[i + 1] >> 4)]
            res += chars[((b[i + 1] & 0xF) << 2) | (b[i + 2] >> 6)]
            res += chars[b[i + 2] & 0x3F]
        elif i + 1 == len(b):
            res += chars[b[i] >> 2]
            res += chars[((b[i] & 0x3) << 4) | (b[i + 1] >> 4)]
            res += chars[(b[i + 1] & 0xF) << 2]
        else:
            res += chars[b[i] >> 2]
            res += chars[(b[i] & 0x3) << 4]
    return res

def encode_plantuml(uml_text: str) -> str:
    """Compress and encode PlantUML text to URL parameter segment."""
    compressed = zlib.compress(uml_text.encode("utf-8"))
    # PlantUML drops the zlib header (first two bytes) and checksum (last 4 bytes)
    stripped = compressed[2:-4]  # type: ignore
    return _encode_64(bytearray(stripped))

def get_plantuml_url(uml_text: str, fmt: str = "svg") -> str:
    encoded = encode_plantuml(uml_text)
    return f"http://www.plantuml.com/plantuml/{fmt}/{encoded}"
