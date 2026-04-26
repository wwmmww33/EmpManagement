import { useEffect, useState, useCallback, useRef } from 'react'
import {
  Table,
  Button,
  Input,
  Space,
  Tag,
  Tooltip,
  Typography,
  Row,
  Col,
  App,
  Popconfirm,
  Switch,
} from 'antd'
import {
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getEmployeeList, deleteEmployee } from '../../api/employee.api'
import type { EmpListItemModel } from '../../types/employee.types'
import { useAuthStore } from '../../store/auth.store'
import { usePermission } from '../../hooks/usePermission'
import EmployeeFormModal from './EmployeeFormModal'

const { Title } = Typography

export default function EmployeeListPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const { canAdd, canEdit, canDelete } = usePermission('employees')

  const [data, setData] = useState<EmpListItemModel[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(15)
  const [searchText, setSearchText] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [isActive, setIsActive] = useState<boolean | undefined>(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editEmpId, setEditEmpId] = useState<number | undefined>()
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSearchChange = (value: string) => {
    setSearchText(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => { setDebouncedSearch(value); setPage(1) }, 300)
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getEmployeeList({ searchText: debouncedSearch, isActive, pageNumber: page, pageSize })
      if (res.success) {
        setData(res.data ?? [])
        setTotal(res.totalCount ?? 0)
      }
    } catch {
      message.error(t('employees.loadFailed'))
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, isActive, page, pageSize, message, t])

  useEffect(() => { load() }, [load])

  const handleDelete = async (empId: number) => {
    if (!user) return
    try {
      const res = await deleteEmployee(empId, user.userId)
      if (res.success) {
        message.success(t('employees.deleted'))
        load()
      } else {
        message.error(res.message)
      }
    } catch {
      message.error(t('employees.deleteFailed'))
    }
  }

  const openAdd = () => { setEditEmpId(undefined); setModalOpen(true) }
  const openEdit = (empId: number) => { setEditEmpId(empId); setModalOpen(true) }

  const columns: ColumnsType<EmpListItemModel> = [
    {
      title: t('employees.fileNo'),
      dataIndex: 'fileNo',
      width: 100,
      render: (v) => v || '—',
    },
    {
      title: t('employees.name'),
      dataIndex: 'fullName',
      render: (name, row) => (
        <Button type="link" style={{ padding: 0 }} onClick={() => navigate(`/employees/${row.empId}`)}>
          {name}
        </Button>
      ),
    },
    { title: t('employees.civilNo'), dataIndex: 'civilNo', width: 130, render: (v) => v || '—' },
    { title: t('employees.department'), dataIndex: 'departmentName', render: (v) => v || '—' },
    { title: t('employees.jobTitle'), dataIndex: 'jobTitleName', render: (v) => v || '—' },
    { title: t('employees.grade'), dataIndex: 'gradeName', width: 90, render: (v) => v || '—' },
    {
      title: t('common.status'),
      dataIndex: 'isActive',
      width: 90,
      render: (v: boolean) =>
        v ? <Tag color="success">{t('common.active')}</Tag> : <Tag color="error">{t('common.inactive')}</Tag>,
    },
    {
      title: t('common.actions'),
      width: 120,
      render: (_, row) => (
        <Space>
          <Tooltip title={t('employees.viewProfile')}>
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/employees/${row.empId}`)}
            />
          </Tooltip>
          {canEdit && (
            <Tooltip title={t('common.edit')}>
              <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(row.empId)} />
            </Tooltip>
          )}
          {canDelete && (
            <Popconfirm
              title={t('employees.deleteConfirm')}
              onConfirm={() => handleDelete(row.empId)}
              okText={t('common.yes')}
              cancelText={t('common.no')}
            >
              <Tooltip title={t('common.delete')}>
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div className="page-container">
      <Row align="middle" justify="space-between" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>
            {t('employees.title')}
          </Title>
        </Col>
        {canAdd && (
          <Col>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
              {t('employees.addEmployee')}
            </Button>
          </Col>
        )}
      </Row>

      <Row gutter={12} style={{ marginBottom: 16 }}>
        <Col flex="auto">
          <Input
            placeholder={t('employees.searchPlaceholder')}
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => handleSearchChange(e.target.value)}
            allowClear
          />
        </Col>
        <Col>
          <Space>
            <span>{t('employees.activeOnly')}</span>
            <Switch
              checked={isActive === true}
              onChange={(checked) => { setIsActive(checked ? true : undefined); setPage(1) }}
            />
          </Space>
        </Col>
      </Row>

      <Table
        rowKey="empId"
        dataSource={data}
        columns={columns}
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: false,
          showTotal: (count) => t('employees.totalItems', { count }),
          onChange: (p) => setPage(p),
        }}
        size="middle"
        style={{ background: '#fff', borderRadius: 8 }}
      />

      <EmployeeFormModal
        open={modalOpen}
        empId={editEmpId}
        onClose={() => setModalOpen(false)}
        onSaved={() => { setModalOpen(false); load() }}
      />
    </div>
  )
}
