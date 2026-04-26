import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Select, Input, InputNumber } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useTranslation } from 'react-i18next'
import { getQualifications, saveQualification, deleteQualification } from '../../api/qualification.api'
import { getQualificationTypes } from '../../api/lookup.api'
import type { EmpQualificationModel } from '../../types/employee.types'
import type { LookupModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLocalName } from '../../utils/lang.utils'

export default function QualificationTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpQualificationModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpQualificationModel | null>(null)
  const [types, setTypes] = useState<LookupModel[]>([])
  const [form] = Form.useForm()
  const localName = useLocalName()

  const load = () => {
    setLoading(true)
    getQualifications(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    getQualificationTypes().then((r) => setTypes(r.data ?? [])).catch(() => {})
  }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpQualificationModel) => { setEditing(row); form.setFieldsValue(row); setModalOpen(true) }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteQualification(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveQualification({ ...values, qualId: editing?.qualId ?? 0, empId, actionBy: user.userId } as never)
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const columns: ColumnsType<EmpQualificationModel> = [
    { title: t('qualification.type'), dataIndex: 'qualificationTypeName' },
    { title: t('qualification.degreeName'), dataIndex: 'degreeName', render: (v) => v || '—' },
    { title: t('qualification.university'), dataIndex: 'university', render: (v) => v || '—' },
    { title: t('qualification.country'), dataIndex: 'country', render: (v) => v || '—' },
    { title: t('qualification.graduationYear'), dataIndex: 'graduationYear', width: 80, render: (v) => v || '—' },
    { title: t('qualification.specialization'), dataIndex: 'specialization', render: (v) => v || '—' },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.qualId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('qualification.addQualification')}</Button>
      </div>
      <Table rowKey="qualId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('qualification.editQualification') : t('qualification.addQualification')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="qualificationTypeId" label={t('qualification.type')} rules={[{ required: true }]}>
            <Select options={types.map((t) => ({ value: t.id, label: localName(t.name, t.nameAR) }))} />
          </Form.Item>
          <Form.Item name="degreeName" label={t('qualification.degreeName')}><Input /></Form.Item>
          <Form.Item name="university" label={t('qualification.university')}><Input /></Form.Item>
          <Form.Item name="country" label={t('qualification.country')}><Input /></Form.Item>
          <Form.Item name="graduationYear" label={t('qualification.graduationYear')}><InputNumber style={{ width: '100%' }} min={1950} max={2100} /></Form.Item>
          <Form.Item name="specialization" label={t('qualification.specialization')}><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
