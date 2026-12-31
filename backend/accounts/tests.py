import io
import tempfile

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from PIL import Image

User = get_user_model()


def _make_png_bytes():
    buf = io.BytesIO()
    img = Image.new('RGB', (16, 16), color=(56, 87, 167))
    img.save(buf, format='PNG')
    return buf.getvalue()


class SimpleJWTAuthTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='rajesh@hems-nepal.com',
            name='Rajesh Shrestha',
            password='securepassword123',
            role=User.Role.ADMIN,
        )
        self.login_url = reverse('accounts:token_obtain_pair')
        self.me_url = reverse('accounts:me')
        self.overview_url = reverse('admin_overview')

    def test_login_returns_tokens_and_user_profile(self):
        response = self.client.post(
            self.login_url,
            data={'email': 'rajesh@hems-nepal.com', 'password': 'securepassword123'},
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertIn('access', payload)
        self.assertIn('refresh', payload)
        self.assertEqual(payload['user']['email'], 'rajesh@hems-nepal.com')
        self.assertEqual(payload['user']['role'], 'admin')

    def test_me_requires_jwt(self):
        response = self.client.get(self.me_url)
        self.assertEqual(response.status_code, 401)

    def test_overview_requires_jwt_and_returns_data(self):
        unauth = self.client.get(self.overview_url)
        self.assertEqual(unauth.status_code, 401)

        login = self.client.post(
            self.login_url,
            data={'email': 'rajesh@hems-nepal.com', 'password': 'securepassword123'},
            content_type='application/json',
        )
        access = login.json()['access']

        auth_headers = {'HTTP_AUTHORIZATION': f'Bearer {access}'}
        me_resp = self.client.get(self.me_url, **auth_headers)
        self.assertEqual(me_resp.status_code, 200)
        self.assertEqual(me_resp.json()['name'], 'Rajesh Shrestha')

        overview_resp = self.client.get(self.overview_url, **auth_headers)
        self.assertEqual(overview_resp.status_code, 200)
        data = overview_resp.json()
        self.assertIn('recent_enquiries', data)
        self.assertIn('recent_applications', data)
        self.assertIn('closing_vacancies', data)


class RolePermissionMatrixTests(TestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            email='admin@hems-nepal.com',
            name='Admin User',
            password='password123',
            role=User.Role.ADMIN,
        )
        self.editor = User.objects.create_user(
            email='editor@hems-nepal.com',
            name='Editor User',
            password='password123',
            role=User.Role.EDITOR,
        )
        self.hr = User.objects.create_user(
            email='hr@hems-nepal.com',
            name='HR User',
            password='password123',
            role=User.Role.HR,
        )
        self.login_url = reverse('accounts:token_obtain_pair')

    def _auth_header(self, email):
        resp = self.client.post(
            self.login_url,
            data={'email': email, 'password': 'password123'},
            content_type='application/json',
        )
        self.assertEqual(resp.status_code, 200)
        return {'HTTP_AUTHORIZATION': f"Bearer {resp.json()['access']}"}

    def test_users_and_settings_are_admin_only(self):
        editor_h = self._auth_header('editor@hems-nepal.com')
        hr_h = self._auth_header('hr@hems-nepal.com')
        admin_h = self._auth_header('admin@hems-nepal.com')

        for url in ['/api/admin/users/', '/api/admin/settings/']:
            self.assertEqual(self.client.get(url).status_code, 401)
            self.assertEqual(self.client.get(url, **editor_h).status_code, 403)
            self.assertEqual(self.client.get(url, **hr_h).status_code, 403)
            self.assertEqual(self.client.get(url, **admin_h).status_code, 200)

    def test_content_and_enquiries_are_admin_or_editor_only(self):
        editor_h = self._auth_header('editor@hems-nepal.com')
        hr_h = self._auth_header('hr@hems-nepal.com')
        admin_h = self._auth_header('admin@hems-nepal.com')

        for url in [
            '/api/admin/services/',
            '/api/admin/projects/',
            '/api/admin/albums/',
            '/api/admin/page-sections/',
            '/api/admin/enquiries/',
        ]:
            self.assertEqual(self.client.get(url).status_code, 401)
            self.assertEqual(self.client.get(url, **hr_h).status_code, 403)
            self.assertEqual(self.client.get(url, **editor_h).status_code, 200)
            self.assertEqual(self.client.get(url, **admin_h).status_code, 200)

    def test_vacancies_and_applications_are_admin_or_hr_only(self):
        editor_h = self._auth_header('editor@hems-nepal.com')
        hr_h = self._auth_header('hr@hems-nepal.com')
        admin_h = self._auth_header('admin@hems-nepal.com')

        for url in ['/api/admin/vacancies/', '/api/admin/applications/']:
            self.assertEqual(self.client.get(url).status_code, 401)
            self.assertEqual(self.client.get(url, **editor_h).status_code, 403)
            self.assertEqual(self.client.get(url, **hr_h).status_code, 200)
            self.assertEqual(self.client.get(url, **admin_h).status_code, 200)

    def test_logo_upload_rejects_svg_and_accepts_valid_png(self):
        admin_h = self._auth_header('admin@hems-nepal.com')
        editor_h = self._auth_header('editor@hems-nepal.com')

        with tempfile.TemporaryDirectory() as tmpdir:
            with override_settings(MEDIA_ROOT=tmpdir):
                svg = SimpleUploadedFile(
                    'bad.svg',
                    b'<svg xmlns="http://www.w3.org/2000/svg"></svg>',
                    content_type='image/svg+xml',
                )
                self.assertEqual(
                    self.client.post('/api/admin/settings/logo/', {'logo': svg}, **editor_h).status_code,
                    403,
                )
                bad_resp = self.client.post('/api/admin/settings/logo/', {'logo': svg}, **admin_h)
                self.assertEqual(bad_resp.status_code, 400)

                png = SimpleUploadedFile('logo.png', _make_png_bytes(), content_type='image/png')
                good_resp = self.client.post('/api/admin/settings/logo/', {'logo': png}, **admin_h)
                self.assertEqual(good_resp.status_code, 201)
                self.assertIn('/media/branding/', good_resp.json()['url'])
                self.assertTrue(good_resp.json()['url'].endswith('.avif'))

                pub = self.client.get('/api/public/settings/')
                self.assertEqual(pub.status_code, 200)
                self.assertEqual(pub.json()['company_logo'], good_resp.json()['url'])

    def test_fake_image_content_is_rejected(self):
        admin_h = self._auth_header('admin@hems-nepal.com')
        fake = SimpleUploadedFile('fake.png', b'not really an image', content_type='image/png')
        resp = self.client.post('/api/admin/upload-image/', {'image': fake}, **admin_h)
        self.assertEqual(resp.status_code, 400)

    def test_change_password_works(self):
        admin_h = self._auth_header('admin@hems-nepal.com')
        bad = self.client.post(
            '/api/auth/change-password/',
            data={'current_password': 'wrong', 'new_password': 'newpassword456'},
            content_type='application/json',
            **admin_h,
        )
        self.assertEqual(bad.status_code, 400)

        ok = self.client.post(
            '/api/auth/change-password/',
            data={'current_password': 'password123', 'new_password': 'newpassword456'},
            content_type='application/json',
            **admin_h,
        )
        self.assertEqual(ok.status_code, 200)

        relogin = self.client.post(
            self.login_url,
            data={'email': 'admin@hems-nepal.com', 'password': 'newpassword456'},
            content_type='application/json',
        )
        self.assertEqual(relogin.status_code, 200)
