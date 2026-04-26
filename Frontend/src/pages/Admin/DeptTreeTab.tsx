import { useEffect, useMemo, useState } from 'react'
import {
  App, Button, Form, Input, Modal, Popconfirm,
  Select, Space, Spin, Switch, Tree,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, HolderOutlined } from '@ant-design/icons'
import type { TreeDataNode, TreeProps } from 'antd'
import { useTranslation } from 'react-i18next'
import { getDepartments, getLocations } from '../../api/lookup.api'
import { saveDepartment, deleteDepartment, moveDepartment } from '../../api/admin.api'
import type { DepartmentModel, LookupModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLangStore } from '../../store/lang.store'

interface DeptNode extends TreeDataNode {
  dept: DepartmentModel
  children: DeptNode[]
}

function buildTree(items: DepartmentModel[], parentId: number | null, lang: string): DeptNode[] {
  return items
    .filter((d) => (d.parentDepartmentId ?? null) === parentId)
    .map((d) => ({
      key: d.departmentId,
      title: '',
      dept: d,
      children: buildTree(items, d.departmentId, lang),
    }))
}

function isDescendant(items: DepartmentModel[], targetId: number | null, sourceId: number): boolean {
  if (targetId === null) return false
  if (targetId === sourceId) return true
  const found = items.find((d) => d.departmentId === targetId)
  if (!found) return false
  return isDescendant(items, found.parentDepartmentId ?? null, sourceId)
}

export default function DeptTreeTab() {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const user = useAuthStore((s) => s.user)
  const lang = useLangStore((s) => s.lang)
  const actionBy = user?.userId ?? 0

  const [depts, setDepts] = useState<DepartmentModel[]>([])
  const [locations, setLocations] = useState<LookupModel[]>([])
  const [loading, setLoading] = useState(false)
  const [moving, setMoving] = useState(false)
  const [form] = Form.useForm()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DepartmentModel | null>(null)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([getDepartments(), getLocations()])
      .then(([d, l]) => { setDepts(d.data ?? []); setLocations(l.data ?? []) })
      .catch(() => message.error(t('admin.loadFailed')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const treeData = useMemo(() => buildTree(depts, null, lang), [depts, lang])

  const locationOptions = useMemo(() => locations.map((l) => ({
    value: l.id,
    label: lang === 'ar' ? (l.nameAR || l.name || '') : (l.name || ''),
  })), [locations, lang])

  const openAdd = (parentDeptId?: number) => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ isActive: true, parentDepartmentId: parentDeptId ?? null })
    setModalOpen(true)
  }

  const openEdit = (dept: DepartmentModel) => {
    setEditing(dept)
    form.setFieldsValue({
      departmentName: dept.departmentName,
      departmentNameAR: dept.departmentNameAR,
      parentDepartmentId: dept.parentDepartmentId,
      locationId: dept.locationId,
      notes: dept.notes,
      isActive: dept.isActive,
    })
    setModalOpen(true)
  }

  const onFinish = async (vals: Record<string, unknown>) => {
    setSaving(true)
    try {
      const res = await saveDepartment({
        departmentId: editing?.departmentId ?? 0,
        departmentName: (vals.departmentName as string) ?? '',
        departmentNameAR: (vals.departmentNameAR as string) ?? null,
        parentDepartmentId: (vals.parentDepartmentId as number) ?? null,
        locationId: (vals.locationId as number) ?? null,
        notes: (vals.notes as string) ?? null,
        isActive: (vals.isActive as boolean) ?? true,
        actionBy,
      })
      if (res.success) { message.success(t('admin.saved')); setModalOpen(false); load() }
      else message.error(res.message)
    } catch { message.error(t('admin.saveFailed')) }
    finally { setSaving(false) }
  }

  const onDelete = async (id: number) => {
    try { await deleteDepartment(id, actionBy); message.success(t('admin.deleted')); load() }
    catch { message.error(t('admin.deleteFailed')) }
  }

  const onDrop: TreeProps['onDrop'] = async (info) => {
    const dragId = Number(info.dragNode.key)
    let newParentId: number | null

    if (!info.dropToGap) {
      newParentId = Number(info.node.key)
    } else {
      const target = depts.find((d) => d.departmentId === Number(info.node.key))
      newParentId = target?.parentDepartmentId ?? null
    }

    if (dragId === newParentId) return
    if (newParentId !== null && isDescendant(depts, newParentId, dragId)) {
      message.warning(t('admin.circularDept'))
      return
    }
    const dragDept = depts.find((d) => d.departmentId === dragId)
    if ((dragDept?.parentDepartmentId ?? null) === newParentId) return

    setMoving(true)
    try {
      const res = await moveDepartment(dragId, newParentId, actionBy)
      if (res.success) { load() }
      else message.error(res.message || t('admin.saveFailed'))
    } catch { message.error(t('admin.saveFailed')) }
    finally { setMoving(false) }
  }

  const titleRender = (nodeData: TreeDataNode) => {
    const { dept } = nodeData as DeptNode
    const name = lang === 'ar'
      ? (dept.departmentNameAR || dept.departmentName || '')
      : (dept.departmentName || '')
    const arLabel = lang !== 'ar' ? dept.departmentNameAR : null

    const locationName = (() => {
      if (!dept.locationId) return null
      const loc = locations.find((l) => l.id === dept.locationId)
      if (!loc) return null
      return lang === 'ar' ? (loc.nameAR || loc.name) : loc.name
    })()

    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <span>
          {name}
          {arLabel && (
            <span style={{ color: '#8c8c8c', fontSize: 12, marginInlineStart: 6 }}>
              ({arLabel})
            </span>
          )}
          {locationName && (
            <span style={{ color: '#1677ff', fontSize: 11, marginInlineStart: 6 }}>
              📍 {locationName}
            </span>
          )}
          {!dept.isActive && (
            <span style={{ color: '#ff4d4f', fontSize: 11, marginInlineStart: 6 }}>
              [{t('common.inactive')}]
            </span>
          )}
        </span>
        <Button
          type="text" size="small" icon={<PlusOutlined />}
          title={t('admin.addChild')}
          onClick={(e) => { e.stopPropagation(); openAdd(dept.departmentId) }}
        />
        <Button
          type="text" size="small" icon={<EditOutlined />}
          onClick={(e) => { e.stopPropagation(); openEdit(dept) }}
        />
        <Popconfirm
          title={t('common.deleteConfirm')}
          onConfirm={() => onDelete(dept.departmentId)}
        >
          <Button
            type="text" size="small" danger icon={<DeleteOutlined />}
            onClick={(e) => e.stopPropagation()}
          />
        </Popconfirm>
      </div>
    )
  }

  return (
    <Spin spinning={loading || moving}>
      <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openAdd()}>
          {t('admin.addNew')}
        </Button>
        <span style={{ color: '#8c8c8c', fontSize: 12 }}>{t('admin.deptDragHint')}</span>
      </div>

      {treeData.length > 0 ? (
        <Tree
          treeData={treeData}
          draggable={{ icon: <HolderOutlined style={{ color: '#bfbfbf' }} /> }}
          blockNode
          defaultExpandAll
          titleRender={titleRender}
          onDrop={onDrop}
        />
      ) : (
        !loading && <div style={{ color: '#8c8c8c' }}>{t('admin.noDepts')}</div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? t('common.edit') : t('common.add')}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="departmentName" label={t('admin.name')} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="departmentNameAR" label={t('admin.nameAR')}>
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item name="parentDepartmentId" label={t('admin.parentDepartment')}>
            <Select
              allowClear showSearch optionFilterProp="label"
              options={depts
                .filter((d) => d.departmentId !== editing?.departmentId)
                .map((d) => ({
                  value: d.departmentId,
                  label: lang === 'ar' ? (d.departmentNameAR || d.departmentName) : d.departmentName,
                }))}
            />
          </Form.Item>
          <Form.Item name="locationId" label={t('common.location')}>
            <Select allowClear showSearch optionFilterProp="label" options={locationOptions} />
          </Form.Item>
          <Form.Item name="notes" label={t('common.notes')}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="isActive" label={t('common.active')} valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Spin>
  )
}
