import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Select, Input, DatePicker, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getDocuments, saveDocument, deleteDocument } from '../../api/document.api'
import { getDocumentTypes } from '../../api/lookup.api'
import type { EmpDocumentModel } from '../../types/employee.types'
import type { LookupModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLocalName } from '../../utils/lang.utils'

export default function DocumentTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpDocumentModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpDocumentModel | null>(null)
  const [types, setTypes] = useState<LookupModel[]>([])
  const [form] = Form.useForm()
  const localName = useLocalName()

  const load = () => {
    setLoading(true)
    getDocuments(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    getDocumentTypes().then((r) => setTypes(r.data ?? [])).catch(() => {})
  }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpDocumentModel) => {
    setEditing(row)
    form.setFieldsValue({
      ...row,
      issueDate: row.issueDate ? dayjs(row.issueDate) : null,
      expirationDate: row.expirationDate ? dayjs(row.expirationDate) : null,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteDocument(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveDocument({
      docId: editing?.docId ?? 0,
      empId,
      documentTypeId: values.documentTypeId as number,
      documentNo: values.documentNo as string | null,
      issueDate: values.issueDate ? (values.issueDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      expirationDate: values.expirationDate ? (values.expirationDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      issuedBy: values.issuedBy as string | null,
      attachmentPath: null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const columns: ColumnsType<EmpDocumentModel> = [
    { title: t('document.documentType'), dataIndex: 'documentTypeName' },
    { title: t('document.documentNo'), dataIndex: 'documentNo', render: (v) => v || '—' },
    { title: t('document.issueDate'), dataIndex: 'issueDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('document.expiryDate'), dataIndex: 'expirationDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('document.issuedBy'), dataIndex: 'issuedBy', render: (v) => v || '—' },
    {
      title: t('common.status'), width: 120,
      render: (_, row) => row.isExpired
        ? <Tag color="error">{t('common.expired')}</Tag>
        : row.daysToExpiry !== null && row.daysToExpiry <= 30
          ? <Tag color="warning">{t('common.expiringSoon')}</Tag>
          : <Tag color="success">{t('common.valid')}</Tag>,
    },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.docId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('document.addDocument')}</Button>
      </div>
      <Table rowKey="docId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('document.editDocument') : t('document.addDocument')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="documentTypeId" label={t('document.documentType')} rules={[{ required: true }]}>
            <Select options={types.map((t) => ({ value: t.id, label: localName(t.name, t.nameAR) }))} />
          </Form.Item>
          <Form.Item name="documentNo" label={t('document.documentNo')}><Input /></Form.Item>
          <Form.Item name="issueDate" label={t('document.issueDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="expirationDate" label={t('document.expiryDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="issuedBy" label={t('document.issuedBy')}><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
