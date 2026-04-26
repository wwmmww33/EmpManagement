import { useEffect, useState } from 'react'
import { Table, Button, Space, Popconfirm, App, Modal, Form, Select, Input, DatePicker } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getPromotions, savePromotion, deletePromotion } from '../../api/promotion.api'
import { getGrades, getJobTitles } from '../../api/lookup.api'
import type { EmpPromotionModel } from '../../types/employee.types'
import type { GradeModel, JobTitleModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLocalName } from '../../utils/lang.utils'

export default function PromotionTab({ empId }: { empId: number }) {
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<EmpPromotionModel[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<EmpPromotionModel | null>(null)
  const [grades, setGrades] = useState<GradeModel[]>([])
  const [jobTitles, setJobTitles] = useState<JobTitleModel[]>([])
  const [form] = Form.useForm()
  const localName = useLocalName()

  const load = () => {
    setLoading(true)
    getPromotions(empId).then((r) => setData(r.data ?? [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    Promise.all([getGrades(), getJobTitles()]).then(([gr, jt]) => {
      setGrades(gr.data ?? [])
      setJobTitles(jt.data ?? [])
    }).catch(() => {})
  }, [empId])

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true) }
  const openEdit = (row: EmpPromotionModel) => {
    setEditing(row)
    form.setFieldsValue({ ...row, effectiveDate: row.effectiveDate ? dayjs(row.effectiveDate) : null })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!user) return
    const r = await deletePromotion(id, user.userId)
    r.success ? (message.success(t('common.deleted')), load()) : message.error(r.message)
  }

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    const r = await savePromotion({
      promotionId: editing?.promotionId ?? 0,
      empId,
      fromGradeId: values.fromGradeId as number,
      toGradeId: values.toGradeId as number,
      fromJobTitleId: values.fromJobTitleId as number | null,
      toJobTitleId: values.toJobTitleId as number | null,
      effectiveDate: (values.effectiveDate as dayjs.Dayjs).format('YYYY-MM-DD'),
      decisionNo: values.decisionNo as string | null,
      reason: values.reason as string | null,
      attachmentPath: null,
      actionBy: user.userId,
    })
    if (r.success) { message.success(t('common.saved')); setModalOpen(false); load() }
    else message.error(r.message)
  }

  const gradeOpts = grades.map((g) => ({ value: g.gradeId, label: localName(g.gradeName, g.gradeNameAR) }))
  const jtOpts = jobTitles.map((j) => ({ value: j.jobTitleId, label: localName(j.jobTitleName, j.jobTitleNameAR) }))

  const columns: ColumnsType<EmpPromotionModel> = [
    { title: t('promotion.fromGrade'), dataIndex: 'fromGradeName', render: (v) => v || '—' },
    { title: t('promotion.toGrade'), dataIndex: 'toGradeName', render: (v) => v || '—' },
    { title: t('promotion.fromJobTitle'), dataIndex: 'fromJobTitleName', render: (v) => v || '—' },
    { title: t('promotion.toJobTitle'), dataIndex: 'toJobTitleName', render: (v) => v || '—' },
    { title: t('promotion.effectiveDate'), dataIndex: 'effectiveDate', render: (v) => dayjs(v).format('DD/MM/YYYY') },
    { title: t('promotion.decisionNo'), dataIndex: 'decisionNo', render: (v) => v || '—' },
    {
      title: '', width: 90,
      render: (_, row) => (
        <Space>
          <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEdit(row)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => handleDelete(row.promotionId)}>
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>{t('promotion.addPromotion')}</Button>
      </div>
      <Table rowKey="promotionId" dataSource={data} columns={columns} loading={loading} size="small" pagination={false} />
      <Modal title={editing ? t('promotion.editPromotion') : t('promotion.addPromotion')} open={modalOpen} onCancel={() => setModalOpen(false)} onOk={() => form.submit()} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="fromGradeId" label={t('promotion.fromGrade')} rules={[{ required: true }]}><Select options={gradeOpts} /></Form.Item>
          <Form.Item name="toGradeId" label={t('promotion.toGrade')} rules={[{ required: true }]}><Select options={gradeOpts} /></Form.Item>
          <Form.Item name="fromJobTitleId" label={t('promotion.fromJobTitle')}><Select showSearch optionFilterProp="label" options={jtOpts} allowClear /></Form.Item>
          <Form.Item name="toJobTitleId" label={t('promotion.toJobTitle')}><Select showSearch optionFilterProp="label" options={jtOpts} allowClear /></Form.Item>
          <Form.Item name="effectiveDate" label={t('promotion.effectiveDate')} rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="decisionNo" label={t('promotion.decisionNo')}><Input /></Form.Item>
          <Form.Item name="reason" label={t('promotion.reason')}><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
