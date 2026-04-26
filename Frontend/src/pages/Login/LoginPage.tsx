import { useState } from 'react'
import { Card, Form, Input, Button, Typography, App } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { login } from '../../api/auth.api'
import { useAuthStore } from '../../store/auth.store'

const { Title, Text } = Typography

export default function LoginPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { t } = useTranslation()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: { emailId: string; password: string }) => {
    setLoading(true)
    try {
      const res = await login(values)
      if (res.success && res.data) {
        setAuth(res.data.user, res.data.token)
        navigate('/dashboard')
      } else {
        message.error(res.message || 'Login failed')
      }
    } catch {
      message.error(t('login.connectionError'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #001529 0%, #1677ff 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 12,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        }}
        styles={{ body: { padding: '40px 40px 32px' } }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={3} style={{ margin: 0, color: '#001529' }}>
            {t('login.title')}
          </Title>
          <Text type="secondary">{t('login.subtitle')}</Text>
        </div>

        <Form layout="vertical" onFinish={onFinish} size="large">
          <Form.Item
            name="emailId"
            rules={[{ required: true, message: t('login.emailRequired') }]}
          >
            <Input prefix={<UserOutlined />} placeholder={t('login.email')} />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: t('login.passwordRequired') }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder={t('login.password')} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              style={{ height: 44, fontSize: 15, fontWeight: 600 }}
            >
              {t('login.signIn')}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
