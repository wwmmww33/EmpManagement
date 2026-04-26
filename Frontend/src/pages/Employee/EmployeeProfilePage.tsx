import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Tabs,
  Avatar,
  Descriptions,
  Tag,
  Button,
  Spin,
  Typography,
  Space,
  App,
} from 'antd'
import {
  UserOutlined,
  ArrowLeftOutlined,
  EditOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { getEmployee } from '../../api/employee.api'
import type { EmpPersonalDetailModel } from '../../types/employee.types'
import EmployeeFormModal from './EmployeeFormModal'
import LeaveTab from '../employee-tabs/LeaveTab'
import QualificationTab from '../employee-tabs/QualificationTab'
import TrainingTab from '../employee-tabs/TrainingTab'
import SalaryTab from '../employee-tabs/SalaryTab'
import DocumentTab from '../employee-tabs/DocumentTab'
import ViolationTab from '../employee-tabs/ViolationTab'
import AbsenceTab from '../employee-tabs/AbsenceTab'
import TransferTab from '../employee-tabs/TransferTab'
import PromotionTab from '../employee-tabs/PromotionTab'
import CommitteeTab from '../employee-tabs/CommitteeTab'
import PassportTab from '../employee-tabs/PassportTab'
import MedicalTab from '../employee-tabs/MedicalTab'
import PerformanceTab from '../employee-tabs/PerformanceTab'
import dayjs from 'dayjs'

const { Title, Text } = Typography

export default function EmployeeProfilePage() {
  const { empId } = useParams<{ empId: string }>()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { t } = useTranslation()
  const id = Number(empId)

  const [emp, setEmp] = useState<EmpPersonalDetailModel | null>(null)
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)

  const load = () => {
    setLoading(true)
    getEmployee(id)
      .then((res) => {
        if (res.success && res.data) setEmp(res.data)
        else message.error(res.message)
      })
      .catch(() => message.error(t('profile.loadFailed')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const fullName = emp
    ? [emp.firstName, emp.middleName, emp.lastName].filter(Boolean).join(' ')
    : ''

  const tabItems = [
    { key: 'leave', label: t('profile.tabs.leave'), children: <LeaveTab empId={id} /> },
    { key: 'qualification', label: t('profile.tabs.qualification'), children: <QualificationTab empId={id} /> },
    { key: 'training', label: t('profile.tabs.training'), children: <TrainingTab empId={id} /> },
    { key: 'salary', label: t('profile.tabs.salary'), children: <SalaryTab empId={id} /> },
    { key: 'document', label: t('profile.tabs.document'), children: <DocumentTab empId={id} /> },
    { key: 'violation', label: t('profile.tabs.violation'), children: <ViolationTab empId={id} /> },
    { key: 'absence', label: t('profile.tabs.absence'), children: <AbsenceTab empId={id} /> },
    { key: 'transfer', label: t('profile.tabs.transfer'), children: <TransferTab empId={id} /> },
    { key: 'promotion', label: t('profile.tabs.promotion'), children: <PromotionTab empId={id} /> },
    { key: 'committee', label: t('profile.tabs.committee'), children: <CommitteeTab empId={id} /> },
    { key: 'passport', label: t('profile.tabs.passport'), children: <PassportTab empId={id} /> },
    { key: 'medical', label: t('profile.tabs.medical'), children: <MedicalTab empId={id} /> },
    { key: 'performance', label: t('profile.tabs.performance'), children: <PerformanceTab empId={id} /> },
  ]

  return (
    <div className="page-container">
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/employees')}>
          {t('profile.back')}
        </Button>
      </Space>

      <Spin spinning={loading}>
        {emp && (
          <>
            <Card
              style={{ marginBottom: 16, borderRadius: 10 }}
              extra={
                <Button icon={<EditOutlined />} onClick={() => setEditOpen(true)}>
                  {t('profile.edit')}
                </Button>
              }
            >
              <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                <Avatar size={80} icon={<UserOutlined />} style={{ background: '#1677ff', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <Title level={4} style={{ margin: 0 }}>{fullName}</Title>
                    <Tag color={emp.isActive ? 'success' : 'error'}>
                      {emp.isActive ? t('common.active') : t('common.inactive')}
                    </Tag>
                  </div>
                  <Descriptions size="small" column={{ xs: 1, sm: 2, md: 3, lg: 4 }}>
                    <Descriptions.Item label={t('profile.fileNo')}>{emp.fileNo || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.civilNo')}>{emp.civilNo || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.email')}>{emp.emailId || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.mobile')}>{emp.mobileNo || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.department')}>{emp.departmentName || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.jobTitle')}>{emp.jobTitleName || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.grade')}>{emp.gradeName || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.location')}>{emp.locationName || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.nationality')}>{emp.nationalityName || '—'}</Descriptions.Item>
                    <Descriptions.Item label={t('profile.hireDate')}>
                      {emp.hireDate ? dayjs(emp.hireDate).format('DD/MM/YYYY') : '—'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('profile.dob')}>
                      {emp.dateOfBirth ? dayjs(emp.dateOfBirth).format('DD/MM/YYYY') : '—'}
                    </Descriptions.Item>
                    <Descriptions.Item label={t('profile.gender')}>
                      {emp.gender === 'M' ? t('profile.male') : emp.gender === 'F' ? t('profile.female') : '—'}
                    </Descriptions.Item>
                  </Descriptions>
                  {emp.firstNameAR && (
                    <Text type="secondary" style={{ marginTop: 8, display: 'block' }} dir="rtl">
                      {[emp.firstNameAR, emp.middleNameAR, emp.lastNameAR].filter(Boolean).join(' ')}
                    </Text>
                  )}
                </div>
              </div>
            </Card>

            <Card style={{ borderRadius: 10 }} styles={{ body: { padding: 0 } }}>
              <Tabs
                defaultActiveKey="leave"
                items={tabItems}
                style={{ padding: '0 16px' }}
                tabBarStyle={{ marginBottom: 0 }}
              />
            </Card>
          </>
        )}
      </Spin>

      <EmployeeFormModal
        open={editOpen}
        empId={id}
        onClose={() => setEditOpen(false)}
        onSaved={() => { setEditOpen(false); load() }}
      />
    </div>
  )
}
