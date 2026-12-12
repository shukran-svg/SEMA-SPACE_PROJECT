from django.test import TestCase

from accounts.models import User
from counselling.models import CounsellingRequest


class CounsellingCaseActionTests(TestCase):
    def setUp(self):
        self.counsellor = User.objects.create_user(
            username='test-counsellor',
            password='TestPass123!',
            role=User.Role.COUNSELLOR,
        )
        self.other_counsellor = User.objects.create_user(
            username='other-counsellor',
            password='TestPass123!',
            role=User.Role.COUNSELLOR,
        )
        self.student = User.objects.create_user(
            username='test-student',
            password='TestPass123!',
            role=User.Role.STUDENT,
        )
        self.client.force_login(self.counsellor)

    def create_case(self, **kwargs):
        return CounsellingRequest.objects.create(
            student=self.student,
            category=CounsellingRequest.Category.PERSONAL,
            description='A test counselling request.',
            **kwargs,
        )

    def test_approve_pending_case_assigns_counsellor(self):
        case = self.create_case()

        response = self.client.post(
            f'/counselling/counsellor/case/{case.case_reference}/approve/'
        )

        case.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(case.status, CounsellingRequest.Status.APPROVED)
        self.assertEqual(case.counsellor, self.counsellor)

    def test_reject_pending_case_requires_and_saves_reason(self):
        case = self.create_case()

        missing_reason = self.client.post(
            f'/counselling/counsellor/case/{case.case_reference}/reject/',
            data={},
        )
        self.assertEqual(missing_reason.status_code, 400)

        response = self.client.post(
            f'/counselling/counsellor/case/{case.case_reference}/reject/',
            data={'reason': 'Outside the available service scope.'},
        )

        case.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(case.status, CounsellingRequest.Status.REJECTED)
        self.assertEqual(case.rejection_reason, 'Outside the available service scope.')

    def test_pending_case_cannot_be_completed(self):
        case = self.create_case(counsellor=self.counsellor)

        response = self.client.post(
            f'/counselling/counsellor/case/{case.case_reference}/complete/'
        )

        self.assertEqual(response.status_code, 409)

    def test_case_edit_requires_ownership(self):
        case = self.create_case(
            counsellor=self.other_counsellor,
            status=CounsellingRequest.Status.APPROVED,
        )

        response = self.client.patch(
            f'/counselling/counsellor/case/{case.case_reference}/edit/',
            data={'category': 'EMOTIONAL', 'description': 'Updated details.'},
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 404)

    def test_terminal_case_cannot_be_deleted(self):
        case = self.create_case(
            counsellor=self.counsellor,
            status=CounsellingRequest.Status.COMPLETED,
        )

        response = self.client.post(
            f'/counselling/counsellor/case/{case.case_reference}/delete/'
        )

        self.assertEqual(response.status_code, 409)
        self.assertTrue(CounsellingRequest.objects.filter(pk=case.pk).exists())

    def test_assigned_case_can_be_deleted(self):
        case = self.create_case(
            counsellor=self.counsellor,
            status=CounsellingRequest.Status.APPROVED,
        )

        response = self.client.delete(
            f'/counselling/counsellor/case/{case.case_reference}/delete/'
        )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(CounsellingRequest.objects.filter(pk=case.pk).exists())
