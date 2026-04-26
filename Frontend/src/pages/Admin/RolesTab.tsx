import { useEffect, useState } from 'react'
import {
  App, Button, Checkbox, Col, Form, Input, Modal,
  Popconfirm, Row, Space, Spin, Switch, Table, Tag,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, LockOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/auth.store'
import { useLangStore } from '../../store/lang.store'
import {
  getRoles, saveRole, deleteRole,
  getRolePermissions, saveRolePermissions,
  type RoleModel, type RolePermission,
} from '../../api/roles.api'

const PERM_KEYS = ['isView', 'isAdd', 'isEdit', 'isDelete', 'isApprove', 'isExport'] as const
type PermKey = typeof PERM_KEYS[number]

export default function RolesTab() {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const user = useAuthStore((s) => s.user)
  const lang = useLangStore((s) => s.lang)
  const actionBy = user?.userId ?? 0

  const [roles, setRoles] = useState<RoleModel[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedRole, setSelectedRole] = useState<RoleModel | null>(null)
  const [permissions, setPermissions] = useState<RolePermission[]>([])
  const [permLoading, setPermLoading] = useState(false)
  const [permSaving, setPermSaving] = useState(false)

  const [form] = Form.useForm()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<RoleModel | null>(null)
  const [saving, setSaving] = useState(false)

  const loadRoles = () => {
    setLoading(true)
    getRoles()
      .then((r) => setRoles(r.data ?? []))
      .catch(() => message.error(t('admin.loadFailed')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadRoles() }, [])

  const loadPermissions = (role: RoleModel) => {
    setSelectedRole(role)
    setPermLoading(true)
    getRolePermissions(role.roleId)
      .then((r) => setPermissions(r.data ?? []))
      .catch(() => message.error(t('admin.loadFailed')))
      .finally(() => setPermLoading(false))
  }

  const togglePerm = (moduleId: number, key: PermKey, value: boolean) => {
    setPermissions((prev) =>
      prev.map((p) => p.moduleId === moduleId ? { ...p, [key]: value } : p)
    )
  }

  const toggleAll = (key: PermKey, value: boolean) => {
    setPermissions((prev) => prev.map((p) => ({ ...p, [key]: value })))
  }

  const savePerms = async () => {
    if (!selectedRole) return
    setPermSaving(true)
    try {
      const res = await saveRolePermissions({
        roleId: selectedRole.roleId,
        permissions: permissions.map((p) => ({
          moduleId:  p.moduleId,
          isView:    p.isView,
          isAdd:     p.isAdd,
          isEdit:    p.isEdit,
          isDelete:  p.isDelete,
          isApprove: p.isApprove,
          isExport:  p.isExport,
        })),
        actionBy,
      })
      if (res.success) message.success(t('admin.saved'))
      else message.error(res.message)
    } catch { message.error(t('admin.saveFailed')) }
    finally { setPermSaving(false) }
  }

  const openAdd = () => { setEditing(null); form.resetFields(); form.setFieldsValue({ isActive: true }); setModalOpen(true) }
  const openEdit = (r: RoleModel) => { setEditing(r); form.setFieldsValue(r); setModalOpen(true) }

  const onFinish = async (vals: Record<string, unknown>) => {
    setSaving(true)
    try {
      const res = await saveRole({
        roleId: editing?.roleId ?? 0,
        roleName: vals.roleName as string,
        roleNameAR: (vals.roleNameAR as string) ?? null,
        roleDescription: (vals.roleDescription as string) ?? null,
        isActive: (vals.isActive as boolean) ?? true,
        actionBy,
      })
      if (res.success) { message.success(t('admin.saved')); setModalOpen(false); loadRoles() }
      else message.error(res.message)
    } catch { message.error(t('admin.saveFailed')) }
    finally { setSaving(false) }
  }

  const onDelete = async (id: number) => {
    try { await deleteRole(id, actionBy); message.success(t('admin.deleted')); loadRoles() }
    catch { message.error(t('admin.deleteFailed')) }
  }

  const permLabels: Record<PermKey, string> = {
    isView:    t('roles.permView'),
    isAdd:     t('roles.permAdd'),
    isEdit:    t('roles.permEdit'),
    isDelete:  t('roles.permDelete'),
    isApprove: t('roles.permApprove'),
    isExport:  t('roles.permExport'),
  }

  const permColumns = [
    {
      title: t('roles.module'), key: 'module', width: 160,
      render: (_: unknown, r: RolePermission) =>
        lang === 'ar' ? (r.moduleNameAR || r.moduleName) : r.moduleName,
    },
    ...PERM_KEYS.map((key) => ({
      title: (
        <div style={{ textAlign: 'center' as const }}>
          <div style={{ fontSize: 11 }}>{permLabels[key]}</div>
          <Checkbox
            checked={permissions.length > 0 && permissions.every((p) => p[key])}
            indeterminate={permissions.some((p) => p[key]) && !permissions.every((p) => p[key])}
            onChange={(e) => toggleAll(key, e.target.checked)}
          />
        </div>
      ),
      key,
      width: 80,
      render: (_: unknown, r: RolePermission) => (
        <div style={{ textAlign: 'center' as const }}>
          <Checkbox
            checked={r[key]}
            onChange={(e) => togglePerm(r.moduleId, key, e.target.checked)}
          />
        </div>
      ),
    })),
  ]

  return (
    <Row gutter={16}>
      {/* ── Left: Roles list ────────────────────────────────────────────── */}
      <Col span={8} style={{ borderInlineEnd: '1px solid #f0f0f0', paddingInlineEnd: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontWeight: 600 }}>{t('roles.title')}</span>
          <Button type="primary" size="small" icon={<PlusOutlined />} onClick={openAdd}>
            {t('admin.addNew')}
          </Button>
        </div>
        <Table
          rowKey="roleId"
          dataSource={roles}
          loading={loading}
          size="small"
          pagination={false}
          rowClassName={(r) => r.roleId === selectedRole?.roleId ? 'ant-table-row-selected' : ''}
          onRow={(r) => ({ onClick: () => loadPermissions(r), style: { cursor: 'pointer' } })}
          columns={[
            {
              title: t('roles.roleName'), key: 'name',
              render: (_: unknown, r: RoleModel) => (
                <Space>
                  {lang === 'ar' ? (r.roleNameAR || r.roleName) : r.roleName}
                  {!r.isActive && <Tag color="red">{t('common.inactive')}</Tag>}
                </Space>
              ),
            },
            {
              key: 'actions', width: 70,
              render: (_: unknown, r: RoleModel) => (
                <Space>
                  <Button size="small" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); openEdit(r) }} />
                  <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => onDelete(r.roleId)}>
                    <Button size="small" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </Col>

      {/* ── Right: Permission matrix ──────────────────────────────────── */}
      <Col span={16}>
        {selectedRole ? (
          <Spin spinning={permLoading}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Space>
                <LockOutlined style={{ color: '#1677ff' }} />
                <span style={{ fontWeight: 600 }}>
                  {lang === 'ar' ? (selectedRole.roleNameAR || selectedRole.roleName) : selectedRole.roleName}
                </span>
              </Space>
              <Button type="primary" loading={permSaving} onClick={savePerms}>
                {t('common.save')}
              </Button>
            </div>
            <Table
              rowKey="moduleId"
              dataSource={permissions}
              columns={permColumns}
              size="small"
              pagination={false}
              bordered
            />
          </Spin>
        ) : (
          <div style={{ color: '#8c8c8c', paddingTop: 40, textAlign: 'center' }}>
            {t('roles.selectRole')}
          </div>
        )}
      </Col>

      {/* ── Role modal ───────────────────────────────────────────────── */}
      <Modal
        open={modalOpen}
        title={editing ? t('common.edit') : t('common.add')}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="roleName" label={t('roles.roleName')} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="roleNameAR" label={t('roles.roleNameAR')}>
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item name="roleDescription" label={t('roles.roleDescription')}>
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
