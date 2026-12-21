"""Extract the supplied read-only manuscript workbook into app data.

Run with: python3 extract_curriculum.py <source.xlsx>
"""
import json
import sys
from pathlib import Path
import openpyxl

source = Path(sys.argv[1])
sheet = openpyxl.load_workbook(source, read_only=True, data_only=True)["Underemner"]
chapters = {}
for row in list(sheet.values)[4:]:
    if not row or not isinstance(row[0], str) or not row[0].startswith("HF-MAT-C-"):
        continue
    lesson_id, number, chapter_title, title, objectives, manuscript = row[:6]
    chapter_id = f"HF-MAT-C-{int(number):02d}"
    chapter = chapters.setdefault(chapter_id, {
        "id": chapter_id, "number": int(number), "title": chapter_title, "lessons": []
    })
    chapter["lessons"].append({
        "id": lesson_id, "title": title, "objectives": objectives or "",
        "manuscript": manuscript or "", "video": {"status": "unavailable", "url": None},
    })

result = {
    "source": source.name,
    "course": {"id": "HF-MAT-C", "subject": "Matematik", "title": "HF Matematik C"},
    "chapters": sorted(chapters.values(), key=lambda chapter: chapter["number"]),
}
output = Path(__file__).parent / "data" / "curriculum.json"
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Imported {len(result['chapters'])} chapters, {sum(len(c['lessons']) for c in result['chapters'])} lessons into {output}")
