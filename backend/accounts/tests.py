from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

User = get_user_model()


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
