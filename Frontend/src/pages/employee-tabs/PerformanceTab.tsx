import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Input, InputNumber, Select } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useTranslation } from 'react-i18next'
import { getPerformances, savePerformance, deletePerformance } from '../../api/performance.api'
import type { EmpPerformanceModel } from '../../types/employee.types'
import { useAuthStore } from '../../store/auth.store'

const quarterOptions = [
  { value: 1, label: 'Q1 (Jan–Mar)' },
  { value: 2, label: 'Q2 (Apr–Jun)' },
  { value: 3, label: 'Q3 (Jul–Sep)' },
  { value: 4, label: 'Q4 (Oct–Dec)' },
]

const currentYear = new Date().getFullYear()
const yearOptions = Array.from({ length: 10 }, (_, i) => ({
  value: currentYear - i,
  label: String(currentYear - i),
}))

export default function PerformanceTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpPerformanceModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpPerformanceModel | null>(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    getPerformances(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpPerformanceModel) => { setEditing(row); form.setFieldsValue(row); setModalOpen(true) }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deletePerformance(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await savePerformance({
      performanceId: editing?.performanceId ?? 0,
      empId,
      year: values.year as number,
      quarterId: values.quarterId as number | null,
      score: values.score as number,
      notes: values.notes as string | null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const scoreColor = (score: number) => {
    if (score >= 90) return '#52c41a'
    if (score >= 75) return '#1677ff'
    if (score >= 60) return '#faad14'
    return '#ff4d4f'
  }

  const columns: ColumnsType<EmpPerformanceModel> = [
    { title: t('performance.year'), dataIndex: 'year', width: 80 },
    { title: t('performance.quarter'), dataIndex: 'quarterName', width: 130, render: (v) => v || 'Annual' },
    {
      title: t('performance.score'), dataIndex: 'score', width: 90,
      render: (v) => <strong style={{ color: scoreColor(v) }}>{v}</strong>,
    },
    { title: 'Grade', dataIndex: 'grade', width: 70, render: (v) => v || '—' },
    { title: 'Evaluated By', dataIndex: 'evaluatedByName', render: (v) => v || '—' },
    { title: t('performance.notes'), dataIndex: 'notes', render: (v) => v || '—' },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.performanceId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('performance.addPerformance')}</Button>
      </div>
      <Table rowKey="performanceId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('performance.editPerformance') : t('performance.addPerformance')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="year" label={t('performance.year')} rules={[{ required: true }]} initialValue={currentYear}>
            <Select options={yearOptions} />
          </Form.Item>
          <Form.Item name="quarterId" label={t('performance.quarter')}><Select options={quarterOptions} allowClear /></Form.Item>
          <Form.Item name="score" label={`${t('performance.score')} (0–100)`} rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} max={100} />
          </Form.Item>
          <Form.Item name="notes" label={t('performance.notes')}><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
