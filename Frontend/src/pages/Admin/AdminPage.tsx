import { useEffect, useState } from 'react'
import { App, Button, Form, Input, Modal, Popconfirm, Space, Table, Tabs } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/auth.store'
import { getLeaveTypes } from '../../api/lookup.api'
import {
  getGradesAdmin,
  getLocationsAdmin,
  getDocumentTypesAdmin,
  getCommitteeTypesAdmin,
  saveGrade,
  deleteGrade,
  saveLocation,
  deleteLocation,
  saveType,
  deleteType,
  saveDocumentType,
  deleteDocumentType,
  saveCommitteeType,
  deleteCommitteeType,
} from '../../api/admin.api'
import type { GradeModel, LocationModel, LookupModel } from '../../types/lookup.types'
import DeptTreeTab from './DeptTreeTab'
import JobTitleTab from './JobTitleTab'
import RolesTab from './RolesTab'
import UsersTab from './UsersTab'

// ── Generic simple-lookup tab (name EN + name AR only) ────────────────────────

interface SimpleItem { id: number; name: string; nameAR: string }

interface SimpleLookupTabProps {
  items: SimpleItem[]
  loading: boolean
  onSave: (id: number, name: string, nameAR: string) => Promise<void>
  onDelete: (id: number) => Promise<void>
}

function SimpleLookupTab({ items, loading, onSave, onDelete }: SimpleLookupTabProps) {
  const { t } = useTranslation()
  const [form] = Form.useForm()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<SimpleItem | null>(null)
  const [saving, setSaving] = useState(false)

  const openAdd = () => { setEditing(null); form.resetFields(); setOpen(true) }
  const openEdit = (item: SimpleItem) => { setEditing(item); form.setFieldsValue(item); setOpen(true) }

  const onFinish = async (vals: { name: string; nameAR: string }) => {
    setSaving(true)
    try { await onSave(editing?.id ?? 0, vals.name, vals.nameAR ?? '') }
    finally { setSaving(false); setOpen(false) }
  }

  const columns = [
    { title: t('admin.name'), dataIndex: 'name', key: 'name' },
    { title: t('admin.nameAR'), dataIndex: 'nameAR', key: 'nameAR' },
    {
      title: t('common.actions'), key: 'actions', width: 120,
      render: (_: unknown, rec: SimpleItem) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(rec)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => onDelete(rec.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <div style={{ marginBottom: 12 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>{t('admin.addNew')}</Button>
      </div>
      <Table rowKey="id" dataSource={items} columns={columns} loading={loading} size="small" pagination={{ pageSize: 15 }} />
      <Modal open={open} title={editing ? t('common.edit') : t('common.add')} onCancel={() => setOpen(false)} onOk={() => form.submit()} confirmLoading={saving} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="name" label={t('admin.name')} rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="nameAR" label={t('admin.nameAR')}><Input dir="rtl" /></Form.Item>
        </Form>
      </Modal>
    </>
  )
}

// ── Grade tab ─────────────────────────────────────────────────────────────────

function GradeTab() {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const user = useAuthStore((s) => s.user)
  const actionBy = user?.userId ?? 0
  const [grades, setGrades] = useState<GradeModel[]>([])
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<GradeModel | null>(null)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    getGradesAdmin().then((r) => setGrades(r.data ?? [])).catch(() => message.error(t('admin.loadFailed'))).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openEdit = (g: GradeModel) => { setEditing(g); form.setFieldsValue({ gradeName: g.gradeName, gradeNameAR: g.gradeNameAR }); setOpen(true) }
  const openAdd = () => { setEditing(null); form.resetFields(); setOpen(true) }

  const onFinish = async (vals: { gradeName: string; gradeNameAR?: string }) => {
    setSaving(true)
    try {
      const res = await saveGrade({ gradeId: editing?.gradeId ?? 0, gradeName: vals.gradeName, gradeNameAR: vals.gradeNameAR ?? null, actionBy })
      if (res.success) { message.success(t('admin.saved')); setOpen(false); load() } else message.error(res.message)
    } catch { message.error(t('admin.saveFailed')) } finally { setSaving(false) }
  }

  const onDelete = async (id: number) => {
    try { await deleteGrade(id, actionBy); message.success(t('admin.deleted')); load() } catch { message.error(t('admin.deleteFailed')) }
  }

  const columns = [
    { title: t('admin.name'), dataIndex: 'gradeName', key: 'name' },
    { title: t('admin.nameAR'), dataIndex: 'gradeNameAR', key: 'nameAR' },
    {
      title: t('common.actions'), key: 'actions', width: 100,
      render: (_: unknown, r: GradeModel) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => onDelete(r.gradeId)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <div style={{ marginBottom: 12 }}><Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>{t('admin.addNew')}</Button></div>
      <Table rowKey="gradeId" dataSource={grades} columns={columns} loading={loading} size="small" pagination={{ pageSize: 15 }} />
      <Modal open={open} title={editing ? t('common.edit') : t('common.add')} onCancel={() => setOpen(false)} onOk={() => form.submit()} confirmLoading={saving} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="gradeName" label={t('admin.name')} rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="gradeNameAR" label={t('admin.nameAR')}><Input dir="rtl" /></Form.Item>
        </Form>
      </Modal>
    </>
  )
}

// ── Location tab ──────────────────────────────────────────────────────────────

function LocationTab() {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const user = useAuthStore((s) => s.user)
  const actionBy = user?.userId ?? 0
  const [locations, setLocations] = useState<LocationModel[]>([])
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<LocationModel | null>(null)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    getLocationsAdmin().then((r) => setLocations(r.data ?? [])).catch(() => message.error(t('admin.loadFailed'))).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openEdit = (l: LocationModel) => { setEditing(l); form.setFieldsValue({ locationName: l.locationName, locationNameAR: l.locationNameAR }); setOpen(true) }
  const openAdd = () => { setEditing(null); form.resetFields(); setOpen(true) }

  const onFinish = async (vals: { locationName: string; locationNameAR?: string }) => {
    setSaving(true)
    try {
      const res = await saveLocation({ locationId: editing?.locationId ?? 0, locationName: vals.locationName, locationNameAR: vals.locationNameAR ?? null, actionBy })
      if (res.success) { message.success(t('admin.saved')); setOpen(false); load() } else message.error(res.message)
    } catch { message.error(t('admin.saveFailed')) } finally { setSaving(false) }
  }

  const onDelete = async (id: number) => {
    try { await deleteLocation(id, actionBy); message.success(t('admin.deleted')); load() } catch { message.error(t('admin.deleteFailed')) }
  }

  const columns = [
    { title: t('admin.name'), dataIndex: 'locationName', key: 'name' },
    { title: t('admin.nameAR'), dataIndex: 'locationNameAR', key: 'nameAR' },
    {
      title: t('common.actions'), key: 'actions', width: 100,
      render: (_: unknown, r: LocationModel) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => onDelete(r.locationId)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <div style={{ marginBottom: 12 }}><Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>{t('admin.addNew')}</Button></div>
      <Table rowKey="locationId" dataSource={locations} columns={columns} loading={loading} size="small" pagination={{ pageSize: 15 }} />
      <Modal open={open} title={editing ? t('common.edit') : t('common.add')} onCancel={() => setOpen(false)} onOk={() => form.submit()} confirmLoading={saving} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="locationName" label={t('admin.name')} rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="locationNameAR" label={t('admin.nameAR')}><Input dir="rtl" /></Form.Item>
        </Form>
      </Modal>
    </>
  )
}

// ── Main AdminPage ─────────────────────────────────────────────────────────────

export default function AdminPage() {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const user = useAuthStore((s) => s.user)
  const actionBy = user?.userId ?? 0

  const [leaveTypes, setLeaveTypes] = useState<LookupModel[]>([])
  const [docTypes, setDocTypes] = useState<LookupModel[]>([])
  const [committeeTypes, setCommitteeTypes] = useState<LookupModel[]>([])

  const [loadingType, setLoadingType] = useState(false)
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [loadingCommittee, setLoadingCommittee] = useState(false)

  const loadLeaveTypes = () => {
    setLoadingType(true)
    getLeaveTypes().then((r) => setLeaveTypes(r.data ?? [])).catch(() => message.error(t('admin.loadFailed'))).finally(() => setLoadingType(false))
  }
  const loadDocTypes = () => {
    setLoadingDoc(true)
    getDocumentTypesAdmin().then((r) => setDocTypes(r.data ?? [])).catch(() => message.error(t('admin.loadFailed'))).finally(() => setLoadingDoc(false))
  }
  const loadCommitteeTypes = () => {
    setLoadingCommittee(true)
    getCommitteeTypesAdmin().then((r) => setCommitteeTypes(r.data ?? [])).catch(() => message.error(t('admin.loadFailed'))).finally(() => setLoadingCommittee(false))
  }

  useEffect(() => { loadLeaveTypes(); loadDocTypes(); loadCommitteeTypes() }, [])

  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>{t('admin.title')}</h2>
      <Tabs
        type="card"
        items={[
          {
            key: 'departments',
            label: t('admin.departments'),
            children: <DeptTreeTab />,
          },
          {
            key: 'jobTitles',
            label: t('admin.jobTitles'),
            children: <JobTitleTab />,
          },
          {
            key: 'grades',
            label: t('admin.grades'),
            children: <GradeTab />,
          },
          {
            key: 'locations',
            label: t('admin.locations'),
            children: <LocationTab />,
          },
          {
            key: 'leaveTypes',
            label: t('admin.leaveTypes'),
            children: (
              <SimpleLookupTab
                items={leaveTypes.map((x) => ({ id: x.id, name: x.name ?? '', nameAR: x.nameAR ?? '' }))}
                loading={loadingType}
                onSave={async (id, name, nameAR) => {
                  const res = await saveType({ id, name, nameAR: nameAR || null, actionBy })
                  if (res.success) { message.success(t('admin.saved')); loadLeaveTypes() } else message.error(res.message)
                }}
                onDelete={async (id) => { await deleteType(id, actionBy); message.success(t('admin.deleted')); loadLeaveTypes() }}
              />
            ),
          },
          {
            key: 'docTypes',
            label: t('admin.documentTypes'),
            children: (
              <SimpleLookupTab
                items={docTypes.map((x) => ({ id: x.id, name: x.name ?? '', nameAR: x.nameAR ?? '' }))}
                loading={loadingDoc}
                onSave={async (id, name, nameAR) => {
                  const res = await saveDocumentType({ id, name, nameAR: nameAR || null, actionBy })
                  if (res.success) { message.success(t('admin.saved')); loadDocTypes() } else message.error(res.message)
                }}
                onDelete={async (id) => { await deleteDocumentType(id, actionBy); message.success(t('admin.deleted')); loadDocTypes() }}
              />
            ),
          },
          {
            key: 'committeeTypes',
            label: t('admin.committeeTypes'),
            children: (
              <SimpleLookupTab
                items={committeeTypes.map((x) => ({ id: x.id, name: x.name ?? '', nameAR: x.nameAR ?? '' }))}
                loading={loadingCommittee}
                onSave={async (id, name, nameAR) => {
                  const res = await saveCommitteeType({ id, name, nameAR: nameAR || null, actionBy })
                  if (res.success) { message.success(t('admin.saved')); loadCommitteeTypes() } else message.error(res.message)
                }}
                onDelete={async (id) => { await deleteCommitteeType(id, actionBy); message.success(t('admin.deleted')); loadCommitteeTypes() }}
              />
            ),
          },
          {
            key: 'roles',
            label: t('roles.title'),
            children: <RolesTab />,
          },
          {
            key: 'users',
            label: t('users.title'),
            children: <UsersTab />,
          },
        ]}
      />
    </div>
  )
}
