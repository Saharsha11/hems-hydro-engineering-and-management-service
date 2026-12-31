import io
import os
import uuid

from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from PIL import Image, ImageOps, UnidentifiedImageError

ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'}
ALLOWED_IMAGE_FORMATS = {'JPEG', 'PNG', 'WEBP', 'GIF', 'AVIF'}

ALLOWED_LOGO_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.avif'}
ALLOWED_LOGO_FORMATS = {'JPEG', 'PNG', 'WEBP', 'AVIF'}


def validate_uploaded_image(uploaded_file, *, max_mb=10, is_logo=False):
    """Validate uploaded raster image by extension, size, and actual file content.

    Strictly rejects SVG and non-image files disguised with image extensions.
    """
    if uploaded_file is None:
        raise ValidationError('No image file provided.')

    max_bytes = max_mb * 1024 * 1024
    if uploaded_file.size > max_bytes:
        raise ValidationError(f'Image must be {max_mb} MB or smaller.')

    ext = os.path.splitext(uploaded_file.name or '')[1].lower()
    if ext == '.svg':
        raise ValidationError('SVG uploads are not permitted. Use PNG, JPG, WebP, or AVIF.')

    allowed_exts = ALLOWED_LOGO_EXTENSIONS if is_logo else ALLOWED_IMAGE_EXTENSIONS
    allowed_formats = ALLOWED_LOGO_FORMATS if is_logo else ALLOWED_IMAGE_FORMATS

    if ext not in allowed_exts:
        label = 'PNG, JPG, WebP, or AVIF' if is_logo else 'JPG, PNG, WebP, GIF, or AVIF'
        raise ValidationError(f'Unsupported file type. Use {label}.')

    content_type = (getattr(uploaded_file, 'content_type', '') or '').lower()
    if 'svg' in content_type:
        raise ValidationError('SVG uploads are not permitted. Use PNG, JPG, WebP, or AVIF.')

    try:
        position = uploaded_file.tell() if hasattr(uploaded_file, 'tell') else 0
    except Exception:
        position = 0

    try:
        img = Image.open(uploaded_file)
        img_format = (img.format or '').upper()
        img.verify()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValidationError('Uploaded file is not a valid image.') from exc
    finally:
        if hasattr(uploaded_file, 'seek'):
            uploaded_file.seek(position)

    if img_format not in allowed_formats:
        label = 'PNG, JPG, WebP, or AVIF' if is_logo else 'JPG, PNG, WebP, GIF, or AVIF'
        raise ValidationError(f'Invalid image content format. Use {label}.')


def convert_to_avif(uploaded_file, *, quality=80, max_width=1920):
    """Convert any validated image file into AVIF format before saving to storage."""
    if hasattr(uploaded_file, 'seek'):
        uploaded_file.seek(0)

    with Image.open(uploaded_file) as raw_img:
        img = ImageOps.exif_transpose(raw_img)
        has_alpha = img.mode in ('RGBA', 'LA') or (
            img.mode == 'P' and 'transparency' in img.info
        )
        img = img.convert('RGBA' if has_alpha else 'RGB')

        if max_width and img.width > max_width:
            ratio = max_width / float(img.width)
            new_height = max(1, int(img.height * ratio))
            img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)

        buffer = io.BytesIO()
        img.save(buffer, format='AVIF', quality=quality)

    return ContentFile(buffer.getvalue(), name=f'{uuid.uuid4().hex}.avif')
