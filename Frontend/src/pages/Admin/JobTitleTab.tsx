import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  App, Button, Col, Form, Input, Modal, Popconfirm,
  Row, Select, Space, Switch, Table, Tree,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons'
import type { TreeDataNode } from 'antd'
import { useTranslation } from 'react-i18next'
import { getDepartments, getJobTitles, getLocations } from '../../api/lookup.api'
import { saveJobTitle, deleteJobTitle } from '../../api/admin.api'
import type { DepartmentModel, JobTitleModel, LookupModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLangStore } from '../../store/lang.store'

function buildDeptTree(items: DepartmentModel[], parentId: number | null, lang: string): TreeDataNode[] {
  return items
    .filter((d) => (d.parentDepartmentId ?? null) === parentId)
    .map((d) => ({
      key: d.departmentId,
      title: lang === 'ar' ? (d.departmentNameAR || d.departmentName || '') : (d.departmentName || ''),
      children: buildDeptTree(items, d.departmentId, lang),
    }))
}

function treeMatchesSearch(node: TreeDataNode, search: string): boolean {
  if (!search) return true
  const title = (node.title as string).toLowerCase()
  if (title.includes(search.toLowerCase())) return true
  return (node.children ?? []).some((c) => treeMatchesSearch(c, search))
}

function filterTree(nodes: TreeDataNode[], search: string): TreeDataNode[] {
  if (!search) return nodes
  return nodes
    .filter((n) => treeMatchesSearch(n, search))
    .map((n) => ({ ...n, children: filterTree(n.children ?? [], search) }))
}

type FilterKey = 'all' | 'none' | number

export default function JobTitleTab() {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const user = useAuthStore((s) => s.user)
  const lang = useLangStore((s) => s.lang)
  const actionBy = user?.userId ?? 0

  const [depts, setDepts] = useState<DepartmentModel[]>([])
  const [jobTitles, setJobTitles] = useState<JobTitleModel[]>([])
  const [locations, setLocations] = useState<LookupModel[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedKey, setSelectedKey] = useState<FilterKey>('all')
  const [deptSearch, setDeptSearch] = useState('')
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])

  // drag-to-dept state
  const draggingJobTitleId = useRef<number | null>(null)
  const [dropTargetDeptId, setDropTargetDeptId] = useState<number | null>(null)

  const [form] = Form.useForm()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<JobTitleModel | null>(null)
  const [saving, setSaving] = useState(false)

  const loadAll = () => {
    setLoading(true)
    Promise.all([getDepartments(), getJobTitles(), getLocations()])
      .then(([d, j, l]) => { setDepts(d.data ?? []); setJobTitles(j.data ?? []); setLocations(l.data ?? []) })
      .catch(() => message.error(t('admin.loadFailed')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadAll() }, [])

  const locationOptions = useMemo(() => locations.map((l) => ({
    value: l.id,
    label: lang === 'ar' ? (l.nameAR || l.name || '') : (l.name || ''),
  })), [locations, lang])

  const deptTree = useMemo(() => buildDeptTree(depts, null, lang), [depts, lang])
  const filteredDeptTree = useMemo(() => filterTree(deptTree, deptSearch), [deptTree, deptSearch])
  const allDeptKeys = useMemo(() => depts.map((d) => d.departmentId), [depts])

  useEffect(() => {
    if (deptSearch) setExpandedKeys(allDeptKeys)
    else setExpandedKeys([])
  }, [deptSearch])

  const filteredJobTitles = useMemo(() => {
    if (selectedKey === 'all') return jobTitles
    if (selectedKey === 'none') return jobTitles.filter((j) => !j.unitId)
    return jobTitles.filter((j) => j.unitId === selectedKey)
  }, [jobTitles, selectedKey])

  const selectedLabel = useMemo(() => {
    if (selectedKey === 'all') return t('admin.allJobTitles')
    if (selectedKey === 'none') return t('admin.unassigned')
    const dept = depts.find((d) => d.departmentId === selectedKey)
    return lang === 'ar' ? (dept?.departmentNameAR || dept?.departmentName) : dept?.departmentName
  }, [selectedKey, depts, lang, t])

  // ── Drop a job title row onto a department node ─────────────────────────────

  const assignJobTitleToDept = useCallback(async (jobTitleId: number, deptId: number) => {
    const jt = jobTitles.find((j) => j.jobTitleId === jobTitleId)
    if (!jt || jt.unitId === deptId) return
    try {
      const res = await saveJobTitle({
        jobTitleId,
        jobTitleName: jt.jobTitleName ?? '',
        jobTitleNameAR: jt.jobTitleNameAR ?? null,
        unitId: deptId,
        locationId: jt.locationId ?? null,
        phone: jt.phone ?? null,
        notes: jt.notes ?? null,
        isActive: jt.isActive,
        actionBy,
      })
      if (res.success) { message.success(t('admin.saved')); loadAll() }
      else message.error(res.message)
    } catch { message.error(t('admin.saveFailed')) }
  }, [jobTitles, actionBy])

  // Custom tree title rendering — adds drag-over highlight and drop zone
  const titleRender = useCallback((node: TreeDataNode) => {
    const isHighlighted = dropTargetDeptId === Number(node.key)
    const isDeptNode = typeof node.key === 'number' || (typeof node.key === 'string' && node.key !== 'all' && node.key !== 'none')
    const deptId = Number(node.key)

    if (!isDeptNode || isNaN(deptId)) {
      return <span>{node.title as string}</span>
    }

    return (
      <span
        style={{
          display: 'inline-block',
          padding: '0 4px',
          borderRadius: 4,
          background: isHighlighted ? '#e6f4ff' : undefined,
          border: isHighlighted ? '1px dashed #1677ff' : '1px solid transparent',
          transition: 'all 0.15s',
        }}
        onDragOver={(e) => {
          if (draggingJobTitleId.current !== null) {
            e.preventDefault()
            e.stopPropagation()
            setDropTargetDeptId(deptId)
          }
        }}
        onDragLeave={() => setDropTargetDeptId(null)}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setDropTargetDeptId(null)
          if (draggingJobTitleId.current !== null) {
            assignJobTitleToDept(draggingJobTitleId.current, deptId)
            draggingJobTitleId.current = null
          }
        }}
      >
        {node.title as string}
      </span>
    )
  }, [dropTargetDeptId, assignJobTitleToDept])

  // ── Form & CRUD ─────────────────────────────────────────────────────────────

  const openAdd = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ isActive: true, unitId: typeof selectedKey === 'number' ? selectedKey : null })
    setModalOpen(true)
  }

  const openEdit = (j: JobTitleModel) => {
    setEditing(j)
    form.setFieldsValue({
      jobTitleName: j.jobTitleName,
      jobTitleNameAR: j.jobTitleNameAR,
      unitId: j.unitId,
      locationId: j.locationId,
      phone: j.phone,
      notes: j.notes,
      isActive: j.isActive,
    })
    setModalOpen(true)
  }

  const onFinish = async (vals: Record<string, unknown>) => {
    setSaving(true)
    try {
      const res = await saveJobTitle({
        jobTitleId: editing?.jobTitleId ?? 0,
        jobTitleName: (vals.jobTitleName as string) ?? '',
        jobTitleNameAR: (vals.jobTitleNameAR as string) ?? null,
        unitId: (vals.unitId as number) ?? null,
        locationId: (vals.locationId as number) ?? null,
        phone: (vals.phone as string) ?? null,
        notes: (vals.notes as string) ?? null,
        isActive: (vals.isActive as boolean) ?? true,
        actionBy,
      })
      if (res.success) { message.success(t('admin.saved')); setModalOpen(false); loadAll() }
      else message.error(res.message)
    } catch { message.error(t('admin.saveFailed')) }
    finally { setSaving(false) }
  }

  const onDelete = async (id: number) => {
    try { await deleteJobTitle(id, actionBy); message.success(t('admin.deleted')); loadAll() }
    catch { message.error(t('admin.deleteFailed')) }
  }

  const columns = [
    {
      title: t('admin.name'), key: 'name',
      render: (_: unknown, r: JobTitleModel) =>
        lang === 'ar' ? (r.jobTitleNameAR || r.jobTitleName) : r.jobTitleName,
    },
    { title: t('admin.nameAR'), dataIndex: 'jobTitleNameAR', key: 'nameAR' },
    {
      title: t('common.status'), dataIndex: 'isActive', key: 'isActive', width: 90,
      render: (v: boolean) => v ? t('common.active') : t('common.inactive'),
    },
    {
      title: t('common.actions'), key: 'actions', width: 100,
      render: (_: unknown, r: JobTitleModel) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => onDelete(r.jobTitleId)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Row gutter={16} style={{ minHeight: 400 }}>
      {/* ── Left: Department tree with search ────────────────────────── */}
      <Col span={7} style={{ borderInlineEnd: '1px solid #f0f0f0', paddingInlineEnd: 12 }}>
        <div style={{ fontWeight: 600, marginBottom: 8, color: '#595959' }}>
          {t('admin.departments')}
        </div>
        <Input
          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
          placeholder={t('common.search')}
          value={deptSearch}
          onChange={(e) => setDeptSearch(e.target.value)}
          allowClear
          size="small"
          style={{ marginBottom: 8 }}
        />
        <Tree
          blockNode
          expandedKeys={deptSearch ? allDeptKeys : expandedKeys}
          onExpand={(keys) => { if (!deptSearch) setExpandedKeys(keys) }}
          selectedKeys={[selectedKey.toString()]}
          titleRender={titleRender}
          treeData={[
            { key: 'all',  title: `${t('admin.allJobTitles')} (${jobTitles.length})` },
            { key: 'none', title: `${t('admin.unassigned')} (${jobTitles.filter(j => !j.unitId).length})` },
            ...filteredDeptTree,
          ]}
          onSelect={(keys) => {
            if (!keys.length) return
            const k = keys[0]
            if (k === 'all') setSelectedKey('all')
            else if (k === 'none') setSelectedKey('none')
            else setSelectedKey(Number(k))
          }}
        />
        <div style={{ color: '#8c8c8c', fontSize: 11, marginTop: 8 }}>
          {t('admin.jobTitleDragHint')}
        </div>
      </Col>

      {/* ── Right: Job titles table ───────────────────────────────────── */}
      <Col span={17}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontWeight: 600 }}>{selectedLabel}</span>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
            {t('admin.addNew')}
          </Button>
        </div>
        <Table
          rowKey="jobTitleId"
          dataSource={filteredJobTitles}
          columns={columns}
          loading={loading}
          size="small"
          pagination={{ pageSize: 15 }}
          onRow={(record) => ({
            draggable: true,
            style: { cursor: 'grab' },
            onDragStart: () => { draggingJobTitleId.current = record.jobTitleId },
            onDragEnd: () => {
              draggingJobTitleId.current = null
              setDropTargetDeptId(null)
            },
          })}
        />
        <div style={{ color: '#8c8c8c', fontSize: 11, marginTop: 4 }}>
          {t('admin.jobTitleDragHint')}
        </div>
      </Col>

      {/* ── Modal ─────────────────────────────────────────────────────── */}
      <Modal
        open={modalOpen}
        title={editing ? t('common.edit') : t('common.add')}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="jobTitleName" label={t('admin.name')} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="jobTitleNameAR" label={t('admin.nameAR')}>
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item name="unitId" label={t('admin.department')}>
            <Select
              allowClear showSearch optionFilterProp="label"
              options={depts.map((d) => ({
                value: d.departmentId,
                label: lang === 'ar' ? (d.departmentNameAR || d.departmentName) : d.departmentName,
              }))}
            />
          </Form.Item>
          <Form.Item name="locationId" label={t('common.location')}>
            <Select allowClear showSearch optionFilterProp="label" options={locationOptions} />
          </Form.Item>
          <Form.Item name="phone" label={t('common.phone')}>
            <Input />
          </Form.Item>
          <Form.Item name="notes" label={t('common.notes')}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="isActive" label={t('common.active')} valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Row>
  )
}
