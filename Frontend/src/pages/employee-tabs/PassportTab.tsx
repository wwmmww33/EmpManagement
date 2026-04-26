import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Input, DatePicker, Switch, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getPassports, savePassport, deletePassport } from '../../api/passport.api'
import type { EmpPassportModel } from '../../types/employee.types'
import { useAuthStore } from '../../store/auth.store'

export default function PassportTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpPassportModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpPassportModel | null>(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    getPassports(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpPassportModel) => {
    setEditing(row)
    form.setFieldsValue({
      ...row,
      issueDate: row.issueDate ? dayjs(row.issueDate) : null,
      expiryDate: row.expiryDate ? dayjs(row.expiryDate) : null,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deletePassport(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await savePassport({
      passportId: editing?.passportId ?? 0,
      empId,
      passportNo: values.passportNo as string | null,
      issueDate: values.issueDate ? (values.issueDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      expiryDate: values.expiryDate ? (values.expiryDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      issuedBy: values.issuedBy as string | null,
      issuedCountry: values.issuedCountry as string | null,
      isWithEmployee: (values.isWithEmployee as boolean) ?? false,
      notes: values.notes as string | null,
      attachmentPath: null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const columns: ColumnsType<EmpPassportModel> = [
    { title: t('passport.passportNo'), dataIndex: 'passportNo', render: (v) => v || '—' },
    { title: t('passport.issueDate'), dataIndex: 'issueDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('passport.expiryDate'), dataIndex: 'expiryDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('passport.issuedBy'), dataIndex: 'issuedBy', render: (v) => v || '—' },
    { title: t('passport.issuedCountry'), dataIndex: 'issuedCountry', render: (v) => v || '—' },
    {
      title: t('passport.withEmployee'), dataIndex: 'isWithEmployee', width: 130,
      render: (v) => v ? <Tag color="success">{t('common.yes')}</Tag> : <Tag color="warning">{t('common.no')}</Tag>,
    },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.passportId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('passport.addPassport')}</Button>
      </div>
      <Table rowKey="passportId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('passport.editPassport') : t('passport.addPassport')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="passportNo" label={t('passport.passportNo')}><Input /></Form.Item>
          <Form.Item name="issueDate" label={t('passport.issueDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="expiryDate" label={t('passport.expiryDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="issuedBy" label={t('passport.issuedBy')}><Input /></Form.Item>
          <Form.Item name="issuedCountry" label={t('passport.issuedCountry')}><Input /></Form.Item>
          <Form.Item name="isWithEmployee" label={t('passport.withEmployee')} valuePropName="checked" initialValue={false}><Switch /></Form.Item>
          <Form.Item name="notes" label={t('passport.notes')}><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
