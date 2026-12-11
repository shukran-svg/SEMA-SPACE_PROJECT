from django.contrib import admin
from .models import Donation, SupportApplication, FundTransaction


class FundAdminPermissionMixin:
    def has_module_permission(self, request):
        return request.user.is_superuser or (
            request.user.is_staff
            and getattr(request.user, "role", None) == "ADMIN"
        )

    def has_view_permission(self, request, obj=None):
        return self.has_module_permission(request)

    def has_add_permission(self, request):
        return self.has_module_permission(request)

    def has_change_permission(self, request, obj=None):
        return self.has_module_permission(request)

    def has_delete_permission(self, request, obj=None):
        return self.has_module_permission(request)


@admin.register(Donation)
class DonationAdmin(FundAdminPermissionMixin, admin.ModelAdmin):
    list_display = (
        'donor_name',
        'amount',
        'payment_method',
        'status',
        'created_at',
    )
    list_filter = ('status', 'payment_method')
    search_fields = ('donor_name', 'payment_reference')
    ordering = ('-created_at',)


@admin.register(SupportApplication)
class SupportApplicationAdmin(FundAdminPermissionMixin, admin.ModelAdmin):
    list_display = (
        'student',
        'support_type',
        'amount_requested',
        'status',
        'created_at',
    )
    list_filter = ('support_type', 'status')
    search_fields = ('student__username',)
    readonly_fields = ('student', 'created_at')


@admin.register(FundTransaction)
class FundTransactionAdmin(FundAdminPermissionMixin, admin.ModelAdmin):
    list_display = (
        'transaction_type',
        'amount',
        'reference',
        'recorded_by',
        'created_at',
    )
    list_filter = ('transaction_type',)
    search_fields = ('reference', 'description')
    ordering = ('-created_at',)
