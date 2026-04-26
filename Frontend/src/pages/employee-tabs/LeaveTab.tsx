import { useEffect, useState } from 'react'
import { Table, Button, Space, Tag, Popconfirm, App, Modal, Form, Select, DatePicker, Input } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getLeaves, saveLeave, deleteLeave } from '../../api/leave.api'
import { getLeaveTypes } from '../../api/lookup.api'
import type { EmpLeaveModel } from '../../types/employee.types'
import type { LookupModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLocalName } from '../../utils/lang.utils'

export default function LeaveTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpLeaveModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpLeaveModel | null>(null)
  const [leaveTypes, setLeaveTypes] = useState<LookupModel[]>([])
  const [form] = Form.useForm()
  const localName = useLocalName()

  const load = () => {
    setLoading(true)
    getLeaves(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    getLeaveTypes().then((r) => setLeaveTypes(r.data ?? [])).catch(() => {})
  }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpLeaveModel) => {
    setEditing(row)
    form.setFieldsValue({
      ...row,
      fromDate: row.fromDate ? dayjs(row.fromDate) : null,
      toDate: row.toDate ? dayjs(row.toDate) : null,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteLeave(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveLeave({
      leaveId: editing?.leaveId ?? 0,
      empId,
      leaveTypeId: values.leaveTypeId as number,
      fromDate: (values.fromDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      toDate: (values.toDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      reason: values.reason as string | null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const statusColor: Record<number, string> = { 1: 'processing', 2: 'success', 3: 'error' }

  const columns: ColumnsType<EmpLeaveModel> = [
    { title: t('leave.leaveType'), dataIndex: 'leaveTypeName' },
    { title: t('leave.fromDate'), dataIndex: 'fromDate', render: (v) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('leave.toDate'), dataIndex: 'toDate', render: (v) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('leave.days'), dataIndex: 'totalDays', width: 70 },
    { title: t('leave.reason'), dataIndex: 'reason', render: (v) => v || '—' },
    {
      title: t('leave.status'), dataIndex: 'statusId', width: 110,
      render: (v, row) => <Tag color={statusColor[v] ?? 'default'}>{row.statusName}</Tag>,
    },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.leaveId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('leave.addLeave')}</Button>
      </div>
      <Table rowKey="leaveId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('leave.editLeave') : t('leave.addLeave')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="leaveTypeId" label={t('leave.leaveType')} rules={[{ required: true }]}>
            <Select options={leaveTypes.map((t) => ({ value: t.id, label: localName(t.name, t.nameAR) }))} />
          </Form.Item>
          <Form.Item name="fromDate" label={t('leave.fromDate')} rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="toDate" label={t('leave.toDate')} rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label={t('leave.reason')}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
