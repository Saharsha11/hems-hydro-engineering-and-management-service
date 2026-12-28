from django.db import models
from django.contrib.auth.models import BaseUserManager,AbstractBaseUser,PermissionsMixin
# Create your models here.

class UserManager(BaseUserManager):
    def create_user(self,email,password = None,**extra):
        if not email:
            raise ValueError("Email is required")
        user = self.model(email=self.normalize_email(email),**extra)
        user.set_password(password)
        user.save(using = self._db)
        return user

    def create_superuser(self,email,password = None, **extra):
        extra.update(is_staff = True, is_superuser = True, role = "admin")
        return self.create_user(email,password,**extra)

class User(AbstractBaseUser,PermissionsMixin):
    class Role(models.TextChoices):
        ADMIN = "admin", "Admin"
        EDITOR = "editor", "Editor"
        HR = "hr", "HR"

    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10, choices=Role.choices,
                            default=Role.EDITOR)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    def __str__(self):
        return self.email