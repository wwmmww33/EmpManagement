import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Input, DatePicker } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getViolations, saveViolation, deleteViolation } from '../../api/violation.api'
import type { EmpViolationModel } from '../../types/employee.types'
import { useAuthStore } from '../../store/auth.store'

export default function ViolationTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpViolationModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpViolationModel | null>(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    getViolations(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpViolationModel) => {
    setEditing(row)
    form.setFieldsValue({ ...row, violationDate: row.violationDate ? dayjs(row.violationDate) : null })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteViolation(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveViolation({
      violationId: editing?.violationId ?? 0,
      empId,
      violationTypeId: 1,
      violationDate: (values.violationDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      description: values.description as string | null,
      penalty: values.penalty as string | null,
      attachmentPath: null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const columns: ColumnsType<EmpViolationModel> = [
    { title: t('violation.type'), dataIndex: 'violationTypeName', render: (v) => v || '—' },
    { title: t('violation.violationDate'), dataIndex: 'violationDate', render: (v) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('violation.description'), dataIndex: 'description', render: (v) => v || '—' },
    { title: t('violation.penalty'), dataIndex: 'penalty', render: (v) => v || '—' },
    { title: t('common.status'), dataIndex: 'statusName', render: (v) => v || '—' },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.violationId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('violation.addViolation')}</Button>
      </div>
      <Table rowKey="violationId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('violation.editViolation') : t('violation.addViolation')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="violationDate" label={t('violation.violationDate')} rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="description" label={t('violation.description')}><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="penalty" label={t('violation.penalty')}><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
