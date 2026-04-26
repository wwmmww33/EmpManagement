import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Select, Input, DatePicker } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getCommittees, saveCommittee, deleteCommittee } from '../../api/committee.api'
import { getCommitteeTypes } from '../../api/lookup.api'
import type { EmpCommitteeModel } from '../../types/employee.types'
import type { LookupModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLocalName } from '../../utils/lang.utils'

export default function CommitteeTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpCommitteeModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpCommitteeModel | null>(null)
  const [types, setTypes] = useState<LookupModel[]>([])
  const [form] = Form.useForm()
  const localName = useLocalName()

  const load = () => {
    setLoading(true)
    getCommittees(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    getCommitteeTypes().then((r) => setTypes(r.data ?? [])).catch(() => {})
  }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpCommitteeModel) => {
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
    const r = await deleteCommittee(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveCommittee({
      ecId: editing?.ecId ?? 0,
      empId,
      ctId: values.ctId as number,
      committeeName: values.committeeName as string | null,
      committeeNameAR: values.committeeNameAR as string | null,
      role: values.role as string | null,
      startDate: values.startDate ? (values.startDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      endDate: values.endDate ? (values.endDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      decisionNo: values.decisionNo as string | null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const columns: ColumnsType<EmpCommitteeModel> = [
    { title: t('committee.type'), dataIndex: 'committeeTypeName', render: (v) => v || '—' },
    { title: t('committee.committeeName'), dataIndex: 'committeeName', render: (v) => v || '—' },
    { title: t('committee.role'), dataIndex: 'role', render: (v) => v || '—' },
    { title: t('committee.startDate'), dataIndex: 'startDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('committee.endDate'), dataIndex: 'endDate', render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '—' },
    { title: t('committee.decisionNo'), dataIndex: 'decisionNo', render: (v) => v || '—' },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.ecId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('committee.addCommittee')}</Button>
      </div>
      <Table rowKey="ecId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('committee.editCommittee') : t('committee.addCommittee')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="ctId" label={t('committee.type')} rules={[{ required: true }]}>
            <Select options={types.map((t) => ({ value: t.id, label: localName(t.name, t.nameAR) }))} />
          </Form.Item>
          <Form.Item name="committeeName" label={t('committee.committeeName')}><Input /></Form.Item>
          <Form.Item name="committeeNameAR" label="اسم اللجنة"><Input dir="rtl" /></Form.Item>
          <Form.Item name="role" label={t('committee.role')}><Input /></Form.Item>
          <Form.Item name="startDate" label={t('committee.startDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="endDate" label={t('committee.endDate')}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="decisionNo" label={t('committee.decisionNo')}><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
