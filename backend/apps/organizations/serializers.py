from rest_framework import serializers
from .models import Shop


class ShopRequestSerializer(serializers.ModelSerializer):

    class Meta:

        model = Shop

        fields = [
            "id",
            "name",
            "business_license_number",
            "phone",
            "guild_category",
            "address",
        ]

        read_only_fields = [
            "id",
        ]

    def validate_business_license_number(self, value):

        if Shop.objects.filter(business_license_number=value).exists():

            raise serializers.ValidationError("این شماره جواز قبلا ثبت شده است.")

        return value

    def validate_phone(self, value):

        if Shop.objects.filter(phone=value).exists():

            raise serializers.ValidationError("این شماره تلفن قبلا ثبت شده است.")

        return value

    def create(self, validated_data):

        request = self.context["request"]

        shop = Shop.objects.create(
            owner=request.user, status="PENDING", **validated_data
        )

        return shop


class ShopDetailSerializer(serializers.ModelSerializer):

    owner_phone = serializers.CharField(source="owner.phone_number", read_only=True)

    owner_name = serializers.SerializerMethodField()

    class Meta:
        model = Shop

        fields = [
            "id",
            "name",
            "business_license_number",
            "phone",
            "guild_category",
            "address",
            "status",
            "owner_phone",
            "owner_name",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "owner_phone",
            "owner_name",
            "created_at",
            "updated_at",
        ]

    def get_owner_name(self, obj):
        if obj.owner:
            return f"{obj.owner.first_name} {obj.owner.last_name}"

        return None


class ShopProfileSerializer(serializers.ModelSerializer):
    shop_name = serializers.CharField(source="name")
    shop_phone = serializers.CharField(source="phone")
    shop_address = serializers.CharField(source="address")

    class Meta:
        model = Shop
        fields = [
            "shop_name",
            "business_license_number",
            "shop_phone",
            "guild_category",
            "shop_address",
            "account_number",
            "iban",
        ]

    def validate_business_license_number(self, value):
        queryset = Shop.objects.filter(business_license_number=value)

        # هنگام ویرایش، خود Shop فعلی را نادیده بگیر
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError("این شماره جواز قبلاً ثبت شده است.")

        return value

    def validate_shop_phone(self, value):
        queryset = Shop.objects.filter(phone=value)

        # هنگام ویرایش، خود Shop فعلی را نادیده بگیر
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError("این شماره تلفن قبلاً ثبت شده است.")

        return value

    def validate_iban(self, value):
        value = value.replace(" ", "").upper()

        if not value.startswith("IR"):
            raise serializers.ValidationError("شماره شبا باید با IR شروع شود.")

        if len(value) != 26:
            raise serializers.ValidationError("شماره شبا باید ۲۶ کاراکتر باشد.")

        queryset = Shop.objects.filter(iban=value)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError("این شماره شبا قبلاً ثبت شده است.")

        return value

    def create(self, validated_data):
        request = self.context["request"]

        return Shop.objects.create(
            owner=request.user,
            status=Shop.Status.PENDING,
            **validated_data,
        )

    def update(self, instance, validated_data):
        """
        فقط برای Shop ردشده استفاده می‌شود.
        بعد از ویرایش، وضعیت دوباره PENDING می‌شود.
        """

        instance.name = validated_data.get(
            "name",
            instance.name,
        )

        instance.business_license_number = validated_data.get(
            "business_license_number",
            instance.business_license_number,
        )

        instance.phone = validated_data.get(
            "phone",
            instance.phone,
        )

        instance.guild_category = validated_data.get(
            "guild_category",
            instance.guild_category,
        )

        instance.address = validated_data.get(
            "address",
            instance.address,
        )

        instance.account_number = validated_data.get(
            "account_number",
            instance.account_number,
        )

        instance.iban = validated_data.get(
            "iban",
            instance.iban,
        )

        instance.status = Shop.Status.PENDING
        instance.reviewed_by = None
        instance.reviewed_at = None
        instance.rejection_reason = ""

        instance.save()

        return instance
