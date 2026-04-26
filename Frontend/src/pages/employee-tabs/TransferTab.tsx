import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Select, Input, DatePicker, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getTransfers, saveTransfer, deleteTransfer } from '../../api/transfer.api'
import { getDepartments, getLocations } from '../../api/lookup.api'
import type { EmpTransferModel } from '../../types/employee.types'
import type { DepartmentModel, LookupModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLocalName } from '../../utils/lang.utils'

export default function TransferTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpTransferModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpTransferModel | null>(null)
  const [departments, setDepartments] = useState<DepartmentModel[]>([])
  const [locations, setLocations] = useState<LookupModel[]>([])
  const [form] = Form.useForm()
  const localName = useLocalName()

  const load = () => {
    setLoading(true)
    getTransfers(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    Promise.all([getDepartments(), getLocations()]).then(([dep, loc]) => {
      setDepartments(dep.data ?? [])
      setLocations(loc.data ?? [])
    }).catch(() => {})
  }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpTransferModel) => {
    setEditing(row)
    form.setFieldsValue({ ...row, effectiveDate: row.effectiveDate ? dayjs(row.effectiveDate) : null })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteTransfer(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveTransfer({
      transferId: editing?.transferId ?? 0,
      empId,
      fromDepartmentId: values.fromDepartmentId as number,
      toDepartmentId: values.toDepartmentId as number,
      fromLocationId: values.fromLocationId as number | null,
      toLocationId: values.toLocationId as number | null,
      effectiveDate: (values.effectiveDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      reason: values.reason as string | null,
      attachmentPath: null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const depOpts = departments.map((d) => ({ value: d.departmentId, label: localName(d.departmentName, d.departmentNameAR) }))
  const locOpts = locations.map((l) => ({ value: l.id, label: localName(l.name, l.nameAR) }))
  const statusColor: Record<number, string> = { 1: 'processing', 2: 'success', 3: 'error' }

  const columns: ColumnsType<EmpTransferModel> = [
    { title: t('transfer.fromDepartment'), dataIndex: 'fromDepartmentName', render: (v) => v || '—' },
    { title: t('transfer.toDepartment'), dataIndex: 'toDepartmentName', render: (v) => v || '—' },
    { title: t('transfer.fromLocation'), dataIndex: 'fromLocationName', render: (v) => v || '—' },
    { title: t('transfer.toLocation'), dataIndex: 'toLocationName', render: (v) => v || '—' },
    { title: t('transfer.effectiveDate'), dataIndex: 'effectiveDate', render: (v) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('common.status'), dataIndex: 'statusId', width: 110, render: (v, row) => <Tag color={statusColor[v] ?? 'default'}>{row.statusName}</Tag> },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.transferId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('transfer.addTransfer')}</Button>
      </div>
      <Table rowKey="transferId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('transfer.editTransfer') : t('transfer.addTransfer')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="fromDepartmentId" label={t('transfer.fromDepartment')} rules={[{ required: true }]}><Select showSearch optionFilterProp="label" options={depOpts} /></Form.Item>
          <Form.Item name="toDepartmentId" label={t('transfer.toDepartment')} rules={[{ required: true }]}><Select showSearch optionFilterProp="label" options={depOpts} /></Form.Item>
          <Form.Item name="fromLocationId" label={t('transfer.fromLocation')}><Select options={locOpts} allowClear /></Form.Item>
          <Form.Item name="toLocationId" label={t('transfer.toLocation')}><Select options={locOpts} allowClear /></Form.Item>
          <Form.Item name="effectiveDate" label={t('transfer.effectiveDate')} rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="reason" label={t('transfer.reason')}><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
