import os
import zipfile

from django.core.exceptions import ValidationError

MAX_CV_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_CV_EXTENSIONS = {'.pdf', '.docx'}
REQUIRED_DOCX_ENTRIES = {'[Content_Types].xml', 'word/document.xml'}


def validate_cv_file(file):
    """Validate CV extension, size (max 5 MB), and actual file content."""
    if not file:
        return

    ext = os.path.splitext(file.name)[1].lower()
    if ext not in ALLOWED_CV_EXTENSIONS:
        raise ValidationError('Only PDF and DOCX files are allowed.')

    if file.size > MAX_CV_SIZE_BYTES:
        raise ValidationError('CV file size must not exceed 5 MB.')

    # Preserve original stream position around content checks
    pos = file.tell() if hasattr(file, 'tell') else 0
    try:
        file.seek(0)
        if ext == '.pdf':
            header = file.read(5)
            if header != b'%PDF-':
                raise ValidationError('The uploaded file is not a valid PDF.')
        elif ext == '.docx':
            if not zipfile.is_zipfile(file):
                raise ValidationError('The uploaded file is not a valid DOCX document.')
            file.seek(0)
            try:
                with zipfile.ZipFile(file, 'r') as zf:
                    names = set(zf.namelist())
                    if not REQUIRED_DOCX_ENTRIES.issubset(names):
                        raise ValidationError('The uploaded file is not a valid DOCX document.')
            except zipfile.BadZipFile as exc:
                raise ValidationError('The uploaded file is not a valid DOCX document.') from exc
    finally:
        file.seek(pos)
