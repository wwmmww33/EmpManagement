import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, InputNumber, DatePicker, Input, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getSalaries, saveSalary, deleteSalary } from '../../api/salary.api'
import type { EmpSalaryModel } from '../../types/employee.types'
import { useAuthStore } from '../../store/auth.store'

export default function SalaryTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpSalaryModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpSalaryModel | null>(null)
  const [form] = Form.useForm()

  const load = () => {
    setLoading(true)
    getSalaries(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpSalaryModel) => {
    setEditing(row)
    form.setFieldsValue({ ...row, effectiveDate: row.effectiveDate ? dayjs(row.effectiveDate) : null })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deleteSalary(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await saveSalary({
      salaryId: editing?.salaryId ?? 0,
      empId,
      basicSalary: values.basicSalary as number,
      housingAllowance: (values.housingAllowance as number) ?? 0,
      transportAllowance: (values.transportAllowance as number) ?? 0,
      otherAllowances: (values.otherAllowances as number) ?? 0,
      effectiveDate: (values.effectiveDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      notes: values.notes as string | null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const fmt = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 2 })

  const columns: ColumnsType<EmpSalaryModel> = [
    { title: t('salary.basic'), dataIndex: 'basicSalary', render: fmt },
    { title: t('salary.housing'), dataIndex: 'housingAllowance', render: fmt },
    { title: t('salary.transport'), dataIndex: 'transportAllowance', render: fmt },
    { title: t('salary.other'), dataIndex: 'otherAllowances', render: fmt },
    { title: t('salary.total'), dataIndex: 'totalSalary', render: (v) => <strong>{fmt(v)}</strong> },
    { title: t('salary.effective'), dataIndex: 'effectiveDate', render: (v) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('common.status'), dataIndex: 'isActive', width: 80, render: (v) => v ? <Tag color="success">{t('common.active')}</Tag> : <Tag>{t('common.past')}</Tag> },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.salaryId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('salary.addSalary')}</Button>
      </div>
      <Table rowKey="salaryId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('salary.editSalary') : t('salary.addSalary')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="basicSalary" label={t('salary.basicSalary')} rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="housingAllowance" label={t('salary.housingAllowance')} initialValue={0}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="transportAllowance" label={t('salary.transportAllowance')} initialValue={0}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="otherAllowances" label={t('salary.otherAllowances')} initialValue={0}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="effectiveDate" label={t('salary.effectiveDate')} rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="notes" label={t('common.notes')}><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
