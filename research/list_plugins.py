import json, pathlib
root = pathlib.Path(__file__).parent
d = json.loads((root / "plugins.json").read_text(encoding="utf-8"))
lines = []
for k, v in d.items():
    tags = ",".join(v.get("tags", []))
    lines.append(f'{k} | {v.get("title","")} | {v.get("author","")} | {v.get("version","")} | {tags} | {v.get("description","")}')
(root / "plugins-index.txt").write_text("\n".join(lines), encoding="utf-8")
print(len(d), "plugins")