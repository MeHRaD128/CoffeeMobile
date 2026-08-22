from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .permissions import IsSuperAdmin
from .serializers import RegisterSerializer, LoginSerializer, DeviceSerializer
from .models import ActiveSession

# Create your views here.


def create_tokens(user):

    refresh = RefreshToken.for_user(user)

    return {"refresh": str(refresh), "access": str(refresh.access_token)}


class RegisterView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = RegisterSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        tokens = create_tokens(user)

        ActiveSession.objects.create(
            user=user,
            device_name=request.headers.get("User-Agent", "Unknown"),
            ip_address=request.META.get("REMOTE_ADDR"),
            user_agent=request.headers.get("User-Agent"),
        )

        return Response(
            {"user": serializer.data, "tokens": tokens}, status=status.HTTP_201_CREATED
        )


class LoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = LoginSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]  # type: ignore

        tokens = create_tokens(user)

        session = ActiveSession.objects.create(
            user=user,
            device_name=request.headers.get("User-Agent", "Unknown"),
            ip_address=request.META.get("REMOTE_ADDR"),
            user_agent=request.headers.get("User-Agent"),
        )

        return Response(
            {
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "phone_number": user.phone_number,
                    "email": user.email,
                    "role": user.role,
                },
                "session_id": session.pk,
                "tokens": tokens,
            }
        )


class LogoutView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        refresh_token = request.data.get("refresh")

        if refresh_token:

            try:

                token = RefreshToken(refresh_token)

                token.blacklist()

            except Exception:

                pass

        ActiveSession.objects.filter(user=request.user).delete()

        return Response({"message": "Logged out successfully"})


class DeviceListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        sessions = ActiveSession.objects.filter(user=request.user)

        serializer = DeviceSerializer(sessions, many=True)

        return Response(serializer.data)


class DeviceDeleteView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):

        deleted, _ = ActiveSession.objects.filter(id=pk, user=request.user).delete()

        if deleted == 0:

            return Response({"error": "Device not found"}, status=404)

        return Response({"message": "Device removed"})


class AdminTestView(APIView):

    permission_classes = [IsSuperAdmin]

    def get(self, request):

        return Response({"message": "Only admins can see this"})
