"""Re-vendor project READMEs into src/content/sources for the agent. Usage: python3 scripts/vendor-readmes.py <dir with cloned repos>"""
import re, sys, pathlib
src, out = pathlib.Path(sys.argv[1]), pathlib.Path("src/content/sources")
REPOS = {"citerag": ("cite-rag", "CiteRAG README"), "tinytrace": ("tinytrace", "tinytrace README"), "nona": ("nona", "NONA README"),
         "fraud": ("graph-based-fraud-detection", "Graph-based fraud detection README"),
         "speech-runtime": ("speech-runtime", "Speech runtime lab README"), "turn-taking-kernel": ("turn-taking-kernel", "Turn-taking kernel README")}
for key, (repo, title) in REPOS.items():
    t = (src / repo / "README.md").read_text()
    t = re.sub(r"```mermaid.*?```", "", t, flags=re.S)
    t = re.sub(r"<[^>]+>", "", t)
    t = re.sub(r"\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)", "", t)   # linked badges first
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", t)                  # images
    t = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t)              # links -> text (empty text drops out)
    t = re.sub(r"^[ \t]*[·|]?[ \t]*$", "", t, flags=re.M)        # lines left holding only separators
    t = re.sub(r"\n{3,}", "\n\n", t).strip()
    (out / f"readme-{key}.md").write_text(f"---\ntitle: {title}\nurl: https://github.com/garvj65/{repo}\n---\n\n{t}\n")
    print(key, len(t))
