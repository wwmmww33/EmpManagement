import { useEffect, useState } from 'react'
import {
  App, Button, Form, Input, Modal, Popconfirm,
  Select, Space, Switch, Table, Tag,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/auth.store'
import { useLangStore } from '../../store/lang.store'
import {
  getUsers, saveUser, deleteUser, getRoles,
  type AppUserModel, type RoleModel,
} from '../../api/roles.api'

export default function UsersTab() {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const user = useAuthStore((s) => s.user)
  const lang = useLangStore((s) => s.lang)
  const actionBy = user?.userId ?? 0

  const [users, setUsers] = useState<AppUserModel[]>([])
  const [roles, setRoles] = useState<RoleModel[]>([])
  const [loading, setLoading] = useState(false)

  const [form] = Form.useForm()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AppUserModel | null>(null)
  const [saving, setSaving] = useState(false)

  const loadAll = () => {
    setLoading(true)
    Promise.all([getUsers(), getRoles()])
      .then(([u, r]) => { setUsers(u.data ?? []); setRoles(r.data ?? []) })
      .catch(() => message.error(t('admin.loadFailed')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadAll() }, [])

  const openAdd = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ isActive: true })
    setModalOpen(true)
  }

  const openEdit = (u: AppUserModel) => {
    setEditing(u)
    form.setFieldsValue({
      userName: u.userName,
      emailId: u.emailId,
      roleId: u.roleId,
      isActive: u.isActive,
    })
    setModalOpen(true)
  }

  const onFinish = async (vals: Record<string, unknown>) => {
    if (!editing && !vals.password) {
      message.error(t('users.passwordRequired'))
      return
    }
    setSaving(true)
    try {
      const res = await saveUser({
        userId: editing?.userId ?? 0,
        userName: vals.userName as string,
        emailId: vals.emailId as string,
        password: (vals.password as string) || undefined,
        roleId: (vals.roleId as number) ?? null,
        isActive: (vals.isActive as boolean) ?? true,
        actionBy,
      })
      if (res.success) { message.success(t('admin.saved')); setModalOpen(false); loadAll() }
      else message.error(res.message)
    } catch { message.error(t('admin.saveFailed')) }
    finally { setSaving(false) }
  }

  const onDelete = async (id: number) => {
    try { await deleteUser(id, actionBy); message.success(t('admin.deleted')); loadAll() }
    catch { message.error(t('admin.deleteFailed')) }
  }

  const roleOptions = roles.map((r) => ({
    value: r.roleId,
    label: lang === 'ar' ? (r.roleNameAR || r.roleName) : r.roleName,
  }))

  const columns = [
    { title: t('users.userName'), dataIndex: 'userName', key: 'name' },
    { title: t('users.email'), dataIndex: 'emailId', key: 'email' },
    {
      title: t('roles.title'), key: 'role',
      render: (_: unknown, r: AppUserModel) =>
        r.roleName ? <Tag color="blue">{r.roleName}</Tag> : <Tag color="default">{t('admin.unassigned')}</Tag>,
    },
    {
      title: t('common.status'), key: 'status',
      render: (_: unknown, r: AppUserModel) =>
        r.isActive ? <Tag color="green">{t('common.active')}</Tag> : <Tag color="red">{t('common.inactive')}</Tag>,
    },
    {
      title: t('common.actions'), key: 'actions', width: 100,
      render: (_: unknown, r: AppUserModel) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title={t('common.deleteConfirm')} onConfirm={() => onDelete(r.userId)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <div style={{ marginBottom: 12 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          {t('admin.addNew')}
        </Button>
      </div>

      <Table
        rowKey="userId"
        dataSource={users}
        columns={columns}
        loading={loading}
        size="small"
        pagination={{ pageSize: 15 }}
      />

      <Modal
        open={modalOpen}
        title={editing ? t('common.edit') : t('common.add')}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item name="userName" label={t('users.userName')} rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="emailId" label={t('users.email')} rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label={t('users.password')}
            rules={editing ? [] : [{ required: true }]}
          >
            <Input.Password placeholder={editing ? t('users.passwordHint') : ''} />
          </Form.Item>
          <Form.Item name="roleId" label={t('roles.title')}>
            <Select allowClear options={roleOptions} />
          </Form.Item>
          <Form.Item name="isActive" label={t('common.active')} valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
