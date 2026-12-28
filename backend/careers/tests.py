import io
import tempfile
import zipfile

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse

from .models import Application, Vacancy
from .validators import validate_cv_file

User = get_user_model()


def make_valid_pdf_bytes():
    return b'%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n'


def make_valid_docx_bytes():
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, 'w') as zf:
        zf.writestr('[Content_Types].xml', '<Types></Types>')
        zf.writestr('word/document.xml', '<document></document>')
    return buffer.getvalue()


class CVValidationTests(TestCase):
    def test_valid_pdf_passes(self):
        uploaded = SimpleUploadedFile('resume.pdf', make_valid_pdf_bytes(), content_type='application/pdf')
        validate_cv_file(uploaded)

    def test_valid_docx_passes(self):
        uploaded = SimpleUploadedFile(
            'resume.docx',
            make_valid_docx_bytes(),
            content_type='application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        )
        validate_cv_file(uploaded)

    def test_fake_pdf_content_rejected(self):
        uploaded = SimpleUploadedFile('fake.pdf', b'not a real pdf', content_type='application/pdf')
        with self.assertRaises(ValidationError):
            validate_cv_file(uploaded)

    def test_fake_docx_content_rejected(self):
        uploaded = SimpleUploadedFile('fake.docx', b'not a real docx zip', content_type='application/octet-stream')
        with self.assertRaises(ValidationError):
            validate_cv_file(uploaded)

    def test_zip_without_word_structure_rejected(self):
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, 'w') as zf:
            zf.writestr('hello.txt', 'hello')
        uploaded = SimpleUploadedFile('not_word.docx', buffer.getvalue())
        with self.assertRaises(ValidationError):
            validate_cv_file(uploaded)

    def test_invalid_extension_rejected(self):
        uploaded = SimpleUploadedFile('resume.txt', b'plain text')
        with self.assertRaises(ValidationError):
            validate_cv_file(uploaded)

    def test_oversized_file_rejected(self):
        oversized = b'%PDF-' + b'0' * (5 * 1024 * 1024)
        uploaded = SimpleUploadedFile('big.pdf', oversized)
        with self.assertRaises(ValidationError):
            validate_cv_file(uploaded)


class CVDownloadPermissionTests(TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.temp_dir = tempfile.TemporaryDirectory()
        cls.settings_override = override_settings(PRIVATE_MEDIA_ROOT=cls.temp_dir.name)
        cls.settings_override.enable()

    @classmethod
    def tearDownClass(cls):
        cls.settings_override.disable()
        cls.temp_dir.cleanup()
        super().tearDownClass()

    def setUp(self):
        self.pdf_bytes = make_valid_pdf_bytes()
        self.vacancy = Vacancy.objects.create(
            title='Hydro Engineer',
            slug='hydro-engineer',
            status=Vacancy.Status.OPEN,
        )
        self.application = Application.objects.create(
            vacancy=self.vacancy,
            name='Applicant One',
            email='applicant@example.com',
            cv_file=SimpleUploadedFile('cv.pdf', self.pdf_bytes, content_type='application/pdf'),
        )
        self.url = reverse('careers:download_cv', args=[self.application.pk])

        self.editor = User.objects.create_user(
            email='editor@example.com',
            name='Editor',
            password='password123',
            role=User.Role.EDITOR,
        )
        self.hr = User.objects.create_user(
            email='hr@example.com',
            name='HR',
            password='password123',
            role=User.Role.HR,
        )
        self.admin_user = User.objects.create_user(
            email='admin@example.com',
            name='Admin',
            password='password123',
            role=User.Role.ADMIN,
        )
        self.superuser = User.objects.create_superuser(
            email='super@example.com',
            name='Super',
            password='password123',
        )

    def test_anonymous_gets_403(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 403)

    def test_editor_gets_403(self):
        self.client.force_login(self.editor)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 403)

    def test_hr_can_download(self):
        self.client.force_login(self.hr)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('attachment', response['Content-Disposition'])
        self.assertEqual(response.getvalue(), self.pdf_bytes)

    def test_admin_can_download(self):
        self.client.force_login(self.admin_user)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('attachment', response['Content-Disposition'])
        self.assertEqual(response.getvalue(), self.pdf_bytes)

    def test_superuser_can_download(self):
        self.client.force_login(self.superuser)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertIn('attachment', response['Content-Disposition'])
        self.assertEqual(response.getvalue(), self.pdf_bytes)
