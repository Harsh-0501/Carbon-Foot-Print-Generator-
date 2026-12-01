import { ActivityController } from '@/controllers/activity.controller';

export async function PATCH(req, { params }) {
  return ActivityController.updateActivity(req, { params });
}

export async function DELETE(req, { params }) {
  return ActivityController.deleteActivity(req, { params });
}
