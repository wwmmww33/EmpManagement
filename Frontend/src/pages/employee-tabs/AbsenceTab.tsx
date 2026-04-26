import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Input, DatePicker, Switch, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getAbsences, saveAbsence, deleteAbsence } from '../../api/absence.api'
import type { EmpAbsenceModel } from '../../types/employee.types'
import { useAuthStore } from '../../store/auth.store'

export default function AbsenceTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpAbsenceModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpAbsenceModel | null>(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    getAbsences(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpAbsenceModel) => {
    setEditing(row)
    form.setFieldsValue({ ...row, absenceDate: row.absenceDate ? dayjs(row.absenceDate) : null })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteAbsence(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveAbsence({
      absenceId: editing?.absenceId ?? 0,
      empId,
      absenceDate: (values.absenceDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      locationId: null,
      reason: values.reason as string | null,
      isExcused: (values.isExcused as boolean) ?? false,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const columns: ColumnsType<EmpAbsenceModel> = [
    { title: t('absence.absenceDate'), dataIndex: 'absenceDate', render: (v) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('absence.location'), dataIndex: 'locationName', render: (v) => v || '—' },
    { title: t('absence.reason'), dataIndex: 'reason', render: (v) => v || '—' },
    {
      title: t('absence.isExcused'), dataIndex: 'isExcused', width: 100,
      render: (v) => v ? <Tag color="success">{t('absence.excused')}</Tag> : <Tag color="error">{t('absence.unexcused')}</Tag>,
    },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.absenceId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('absence.addAbsence')}</Button>
      </div>
      <Table rowKey="absenceId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('absence.editAbsence') : t('absence.addAbsence')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="absenceDate" label={t('absence.absenceDate')} rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="reason" label={t('absence.reason')}><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="isExcused" label={t('absence.isExcused')} valuePropName="checked" initialValue={false}><Switch /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
