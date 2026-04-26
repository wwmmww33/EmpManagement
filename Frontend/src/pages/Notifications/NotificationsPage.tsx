import { useEffect, useState } from 'react'
import { List, Typography, Badge, Button, App, Card, Tag } from 'antd'
import { BellOutlined, CheckOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { useTranslation } from 'react-i18next'
import { getNotifications, markAsRead } from '../../api/notification.api'
import { useNotificationStore } from '../../store/notification.store'
import { useAuthStore } from '../../store/auth.store'
import type { NotificationModel } from '../../types/lookup.types'

dayjs.extend(relativeTime)

const { Title, Text } = Typography

export default function NotificationsPage() {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { decrement } = useNotificationStore()
  const [data, setData] = useState<NotificationModel[]>([])
  const [loading, setLoading] = useState(false)

  const load = () => {
    if (!user) return
    setLoading(true)
    getNotifications(user.userId)
      .then((r) => setData(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [user?.userId])

  const handleMarkRead = async (notif: NotificationModel) => {
    if (!user || notif.isRead) return
    const r = await markAsRead(notif.notifId, user.userId)
    if (r.success) {
      setData((prev) => prev.map((n) => n.notifId === notif.notifId ? { ...n, isRead: true } : n))
      decrement()
    } else {
      message.error(r.message)
    }
  }

  return (
    <div className="page-container">
      <Title level={4} style={{ marginBottom: 16 }}>
        {t('notifications.title')}
      </Title>
      <Card>
        <List
          loading={loading}
          dataSource={data}
          locale={{ emptyText: t('notifications.empty') }}
          renderItem={(notif) => (
            <List.Item
              style={{
                background: notif.isRead ? '#fff' : '#e6f4ff',
                padding: '12px 16px',
                borderRadius: 6,
                marginBottom: 4,
                cursor: 'pointer',
              }}
              onClick={() => handleMarkRead(notif)}
              actions={[
                !notif.isRead && (
                  <Button
                    key="read"
                    type="text"
                    size="small"
                    icon={<CheckOutlined />}
                    onClick={(e) => { e.stopPropagation(); handleMarkRead(notif) }}
                  >
                    {t('notifications.markRead')}
                  </Button>
                ),
              ].filter(Boolean)}
            >
              <List.Item.Meta
                avatar={
                  <Badge dot={!notif.isRead}>
                    <BellOutlined style={{ fontSize: 20, color: '#1677ff' }} />
                  </Badge>
                }
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Text strong>{notif.title || notif.titleAR}</Text>
                    {notif.notifType && <Tag>{notif.notifType}</Tag>}
                    {!notif.isRead && <Tag color="blue">{t('notifications.new')}</Tag>}
                  </div>
                }
                description={
                  <div>
                    <Text type="secondary">{notif.body || notif.bodyAR}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {notif.createdDate ? dayjs(notif.createdDate).fromNow() : ''}
                    </Text>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  )
}
