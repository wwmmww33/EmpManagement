import api from './axios'
import type { ApiResponse } from '../types/common.types'
import type { NotificationModel } from '../types/lookup.types'

export const getNotifications = (userId: number) =>
  api.get<ApiResponse<NotificationModel[]>>(`/notification/${userId}`).then((r) => r.data)

export const getUnreadCount = (userId: number) =>
  api.get<ApiResponse<number>>(`/notification/${userId}/unread-count`).then((r) => r.data)

export const markAsRead = (notifId: number, userId: number) =>
  api.put<ApiResponse<null>>(`/notification/${notifId}/mark-read`, null, { params: { userId } }).then((r) => r.data)
