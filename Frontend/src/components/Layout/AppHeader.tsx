import { useEffect } from 'react'
import { Layout, Badge, Avatar, Dropdown, Space, Typography, Button } from 'antd'
import {
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  KeyOutlined,
  GlobalOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/auth.store'
import { useNotificationStore } from '../../store/notification.store'
import { useLangStore } from '../../store/lang.store'
import { getUnreadCount } from '../../api/notification.api'

const { Header } = Layout
const { Text } = Typography

export default function AppHeader() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { user, clearAuth } = useAuthStore()
  const { unreadCount, setUnreadCount } = useNotificationStore()
  const { lang, setLang } = useLangStore()

  useEffect(() => {
    if (!user) return
    getUnreadCount(user.userId)
      .then((res) => res.data !== null && setUnreadCount(res.data))
      .catch(() => {})
  }, [user, setUnreadCount])

  const userMenuItems = [
    {
      key: 'change-password',
      icon: <KeyOutlined />,
      label: t('header.changePassword'),
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('header.logout'),
      danger: true,
    },
  ]

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === 'logout') {
      clearAuth()
      navigate('/login')
    }
  }

  return (
    <Header
      style={{
        background: '#fff',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 20,
        boxShadow: '0 1px 4px rgba(0,21,41,.08)',
      }}
    >
      <Button
        type="text"
        icon={<GlobalOutlined />}
        onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
        style={{ fontWeight: 600 }}
      >
        {lang === 'en' ? 'عربي' : 'English'}
      </Button>

      <Badge count={unreadCount} size="small">
        <BellOutlined
          style={{ fontSize: 18, cursor: 'pointer' }}
          onClick={() => navigate('/notifications')}
        />
      </Badge>

      <Dropdown menu={{ items: userMenuItems, onClick: handleMenuClick }} placement="bottomRight">
        <Space style={{ cursor: 'pointer' }}>
          <Avatar icon={<UserOutlined />} size="small" style={{ background: '#1677ff' }} />
          <Text>{user?.fullName}</Text>
        </Space>
      </Dropdown>
    </Header>
  )
}
