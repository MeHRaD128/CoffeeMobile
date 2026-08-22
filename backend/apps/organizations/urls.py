from django.urls import path
from .views import (
    ShopProfileStatusView,
    ShopProfileCompleteView,
)

urlpatterns = [
    path(
        "profile/status/", ShopProfileStatusView.as_view(), name="shop-profile-status"
    ),
    path(
        "profile/complete/",
        ShopProfileCompleteView.as_view(),
        name="shop-profile-complete",
    ),
]
