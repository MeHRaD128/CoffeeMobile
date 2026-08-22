from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from .models import ActiveSession

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):

    identity = serializers.CharField(write_only=True)

    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:

        model = User

        fields = [
            "identity",
            "password",
            "first_name",
            "last_name",
        ]

    def validate_identity(self, value):

        if User.objects.filter(username=value).exists():

            raise serializers.ValidationError("Username already exists")

        if User.objects.filter(phone_number=value).exists():

            raise serializers.ValidationError("Phone number already exists")

        if "@" in value:

            if User.objects.filter(email=value).exists():

                raise serializers.ValidationError("Email already exists")

        return value

    def create(self, validated_data):

        identity = validated_data.pop("identity")

        user = User()

        if "@" in identity:

            user.email = identity

            user.username = identity

        elif identity.isdigit():

            user.phone_number = identity  # type: ignore

            user.username = identity

        else:

            user.username = identity

        user.first_name = validated_data.get("first_name", "")

        user.last_name = validated_data.get("last_name", "")

        user.set_password(validated_data["password"])

        user.save()

        return user


class LoginSerializer(serializers.Serializer):

    login = serializers.CharField()

    password = serializers.CharField(write_only=True)

    def validate(self, attrs):

        login = attrs.get("login")
        password = attrs.get("password")

        user = None

        # username
        try:

            user = User.objects.get(username=login)

        except User.DoesNotExist:

            pass

        # email

        if user is None:

            try:

                user = User.objects.get(email=login)

            except User.DoesNotExist:

                pass

        # phone

        if user is None:

            try:

                user = User.objects.get(phone_number=login)

            except User.DoesNotExist:

                pass

        if user is None:

            raise serializers.ValidationError("Invalid credentials")

        user = authenticate(username=user.username, password=password)

        if user is None:

            raise serializers.ValidationError("Invalid credentials")

        attrs["user"] = user

        return attrs


class DeviceSerializer(serializers.ModelSerializer):

    class Meta:

        model = ActiveSession

        fields = [
            "id",
            "device_name",
            "ip_address",
            "user_agent",
            "created_at",
            "last_activity",
        ]
