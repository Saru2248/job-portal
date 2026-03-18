from io import BytesIO
from docx import Document

def read_text(file_bytes, filename):
    filename = filename.lower()

    # ---- DOCX Handling ----
    if filename.endswith(".docx"):
        doc = Document(BytesIO(file_bytes))
        full_text = []
        for p in doc.paragraphs:
            full_text.append(p.text)
        return "\n".join(full_text)

    # ---- TXT Handling ----
    if filename.endswith(".txt"):
        return file_bytes.decode("utf-8", "ignore")

    # ---- PDF Handling ----
    if filename.endswith(".pdf"):
        from pdfminer.high_level import extract_text
        return extract_text(BytesIO(file_bytes))

    # fallback
    return file_bytes.decode("utf-8", "ignore")
