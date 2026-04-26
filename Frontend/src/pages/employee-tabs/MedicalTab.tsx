import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Input, DatePicker, InputNumber } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getMedicals, saveMedical, deleteMedical } from '../../api/medical.api'
import type { EmpMedicalModel } from '../../types/employee.types'
import { useAuthStore } from '../../store/auth.store'

export default function MedicalTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpMedicalModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpMedicalModel | null>(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    getMedicals(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpMedicalModel) => {
    setEditing(row)
    form.setFieldsValue({
      ...row,
      checkDate: row.checkDate ? dayjs(row.checkDate) : null,
      expiryDate: row.expiryDate ? dayjs(row.expiryDate) : null,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteMedical(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveMedical({
      medicalId: editing?.medicalId ?? 0,
      empId,
      medicalTypeId: (values.medicalTypeId as number) ?? 1,
      checkDate: values.checkDate ? (values.checkDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      expiryDate: values.expiryDate ? (values.expiryDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      result: values.result as string | null,
      notes: values.notes as string | null,
      attachmentPath: null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const columns: ColumnsType<EmpMedicalModel> = [
    { title: t('medical.type'), dataIndex: 'medicalTypeName', render: (v) => v || '—' },
    { title: t('medical.checkDate'), dataIndex: 'checkDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('medical.expiryDate'), dataIndex: 'expiryDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('medical.result'), dataIndex: 'result', render: (v) => v || '—' },
    { title: t('medical.notes'), dataIndex: 'notes', render: (v) => v || '—' },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.medicalId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('medical.addMedical')}</Button>
      </div>
      <Table rowKey="medicalId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('medical.editMedical') : t('medical.addMedical')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="medicalTypeId" label={t('medical.type')} initialValue={1}><InputNumber style={{ width: '100%' }} min={1} /></Form.Item>
          <Form.Item name="checkDate" label={t('medical.checkDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="expiryDate" label={t('medical.expiryDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="result" label={t('medical.result')}><Input /></Form.Item>
          <Form.Item name="notes" label={t('medical.notes')}><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
