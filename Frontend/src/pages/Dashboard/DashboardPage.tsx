import { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Typography, Spin } from 'antd'
import {
  TeamOutlined,
  CheckCircleOutlined,
  StopOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { getEmployeeStats } from '../../api/employee.api'

const { Title } = Typography

export default function DashboardPage() {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, newThisMonth: 0 })

  useEffect(() => {
    getEmployeeStats()
      .then((res) => { if (res.success && res.data) setStats(res.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const cards = [
    {
      title: t('dashboard.totalEmployees'),
      value: stats.total,
      icon: <TeamOutlined style={{ fontSize: 32, color: '#1677ff' }} />,
      color: '#e6f4ff',
    },
    {
      title: t('dashboard.active'),
      value: stats.active,
      icon: <CheckCircleOutlined style={{ fontSize: 32, color: '#52c41a' }} />,
      color: '#f6ffed',
    },
    {
      title: t('dashboard.inactive'),
      value: stats.inactive,
      icon: <StopOutlined style={{ fontSize: 32, color: '#ff4d4f' }} />,
      color: '#fff2f0',
    },
    {
      title: t('dashboard.newThisMonth'),
      value: stats.newThisMonth,
      icon: <UserOutlined style={{ fontSize: 32, color: '#722ed1' }} />,
      color: '#f9f0ff',
    },
  ]

  return (
    <div className="page-container">
      <Title level={4} style={{ marginBottom: 24 }}>
        {t('dashboard.title')}
      </Title>
      <Spin spinning={loading}>
        <Row gutter={[16, 16]}>
          {cards.map((card) => (
            <Col xs={24} sm={12} lg={6} key={card.title}>
              <Card
                style={{ borderRadius: 10, background: card.color, border: 'none' }}
                styles={{ body: { padding: 24 } }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Statistic title={card.title} value={card.value} />
                  {card.icon}
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Spin>
    </div>
  )
}
