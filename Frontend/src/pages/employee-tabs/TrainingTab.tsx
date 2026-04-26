import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Select, Input, DatePicker } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getTrainings, saveTraining, deleteTraining } from '../../api/training.api'
import { getTrainingTypes } from '../../api/lookup.api'
import type { EmpTrainingModel } from '../../types/employee.types'
import type { LookupModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLocalName } from '../../utils/lang.utils'

export default function TrainingTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpTrainingModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpTrainingModel | null>(null)
  const [types, setTypes] = useState<LookupModel[]>([])
  const [form] = Form.useForm()
  const localName = useLocalName()

  const load = () => {
    setLoading(true)
    getTrainings(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    getTrainingTypes().then((r) => setTypes(r.data ?? [])).catch(() => {})
  }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpTrainingModel) => {
    setEditing(row)
    form.setFieldsValue({
      ...row,
      startDate: row.startDate ? dayjs(row.startDate) : null,
      endDate: row.endDate ? dayjs(row.endDate) : null,
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteTraining(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveTraining({
      trainingId: editing?.trainingId ?? 0,
      empId,
      trainingTypeId: values.trainingTypeId as number,
      trainingName: values.trainingName as string | null,
      institution: values.institution as string | null,
      country: values.country as string | null,
      startDate: values.startDate ? (values.startDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      endDate: values.endDate ? (values.endDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      certificateNo: values.certificateNo as string | null,
      attachmentPath: null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const columns: ColumnsType<EmpTrainingModel> = [
    { title: t('training.type'), dataIndex: 'trainingTypeName' },
    { title: t('training.trainingName'), dataIndex: 'trainingName', render: (v) => v || '—' },
    { title: t('training.institution'), dataIndex: 'institution', render: (v) => v || '—' },
    { title: t('training.country'), dataIndex: 'country', render: (v) => v || '—' },
    { title: t('training.startDate'), dataIndex: 'startDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('training.endDate'), dataIndex: 'endDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('training.days'), dataIndex: 'durationDays', width: 70, render: (v) => v ?? '—' },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.trainingId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('training.addTraining')}</Button>
      </div>
      <Table rowKey="trainingId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('training.editTraining') : t('training.addTraining')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="trainingTypeId" label={t('training.type')} rules={[{ required: true }]}>
            <Select options={types.map((t) => ({ value: t.id, label: localName(t.name, t.nameAR) }))} />
          </Form.Item>
          <Form.Item name="trainingName" label={t('training.trainingName')}><Input /></Form.Item>
          <Form.Item name="institution" label={t('training.institution')}><Input /></Form.Item>
          <Form.Item name="country" label={t('training.country')}><Input /></Form.Item>
          <Form.Item name="startDate" label={t('training.startDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="endDate" label={t('training.endDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="certificateNo" label={t('training.certificateNo')}><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
