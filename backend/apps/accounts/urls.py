from django.urls import path

from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    DeviceListView,
    DeviceDeleteView,
    AdminTestView,
)

urlpatterns = [
    path("register/", RegisterView.as_view()),
    path("login/", LoginView.as_view()),
    path("logout/", LogoutView.as_view()),
    path("devices/", DeviceListView.as_view()),
    path("devices/<int:pk>/", DeviceDeleteView.as_view()),
    path("admin-test/", AdminTestView.as_view()),
]
