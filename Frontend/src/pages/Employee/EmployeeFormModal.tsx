import { useEffect, useState } from 'react'
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Row,
  Col,
  App,
  Spin,
  Switch,
  Divider,
} from 'antd'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { getEmployee, saveEmployee } from '../../api/employee.api'
import {
  getNationalities,
  getDepartments,
  getJobTitles,
  getGrades,
  getLocations,
} from '../../api/lookup.api'
import type { LookupModel, DepartmentModel, JobTitleModel, GradeModel } from '../../types/lookup.types'
import { useAuthStore } from '../../store/auth.store'
import { useLangStore } from '../../store/lang.store'

interface Props {
  open: boolean
  empId?: number
  onClose: () => void
  onSaved: () => void
}

export default function EmployeeFormModal({ open, empId, onClose, onSaved }: Props) {
  const [form] = Form.useForm()
  const { message } = App.useApp()
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const lang = useLangStore((s) => s.lang)
  const loc = <T extends { name: string | null; nameAR: string | null }>(item: T) =>
    lang === 'ar' ? (item.nameAR || item.name || '') : (item.name || '')

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [nationalities, setNationalities] = useState<LookupModel[]>([])
  const [departments, setDepartments] = useState<DepartmentModel[]>([])
  const [jobTitles, setJobTitles] = useState<JobTitleModel[]>([])
  const [grades, setGrades] = useState<GradeModel[]>([])
  const [locations, setLocations] = useState<LookupModel[]>([])

  useEffect(() => {
    if (!open) return
    Promise.all([
      getNationalities(),
      getDepartments(),
      getJobTitles(),
      getGrades(),
      getLocations(),
    ]).then(([nat, dep, jt, gr, lc]) => {
      setNationalities(nat.data ?? [])
      setDepartments(dep.data ?? [])
      setJobTitles(jt.data ?? [])
      setGrades(gr.data ?? [])
      setLocations(lc.data ?? [])
    }).catch(() => {})
  }, [open])

  useEffect(() => {
    if (!open) { form.resetFields(); return }
    if (!empId) return
    setLoading(true)
    getEmployee(empId)
      .then((res) => {
        if (res.success && res.data) {
          const d = res.data
          form.setFieldsValue({
            ...d,
            dateOfBirth: d.dateOfBirth ? dayjs(d.dateOfBirth) : null,
            hireDate: d.hireDate ? dayjs(d.hireDate) : null,
            expiryDateCivilNo: d.expiryDateCivilNo ? dayjs(d.expiryDateCivilNo) : null,
            expiryDatePassportNo: d.expiryDatePassportNo ? dayjs(d.expiryDatePassportNo) : null,
          })
        }
      })
      .catch(() => message.error(t('employeeForm.loadFailed')))
      .finally(() => setLoading(false))
  }, [open, empId, form, message, t])

  const onFinish = async (values: Record<string, unknown>) => {
    if (!user) return
    setSaving(true)
    try {
      const payload = {
        empId: empId ?? 0,
        firstName: values.firstName as string | null ?? null,
        firstNameAR: values.firstNameAR as string | null ?? null,
        middleName: values.middleName as string | null ?? null,
        middleNameAR: values.middleNameAR as string | null ?? null,
        lastName: values.lastName as string | null ?? null,
        lastNameAR: values.lastNameAR as string | null ?? null,
        fourthName: values.fourthName as string | null ?? null,
        fourthNameAR: values.fourthNameAR as string | null ?? null,
        civilNo: values.civilNo as string | null ?? null,
        fileNo: values.fileNo as string | null ?? null,
        emailId: (values.emailId as string) ?? '',
        mobileNo: values.mobileNo as string | null ?? null,
        phoneNo: values.phoneNo as string | null ?? null,
        gender: values.gender as string | null ?? null,
        dateOfBirth: values.dateOfBirth ? (values.dateOfBirth as dayjs.Dayjs).format('YYYY-MM-DD') : null,
        hireDate: values.hireDate ? (values.hireDate as dayjs.Dayjs).format('YYYY-MM-DD') : null,
        placeOfBirth: values.placeOfBirth as string | null ?? null,
        nationalityId: values.nationalityId as number | null ?? null,
        maritalStatusId: values.maritalStatusId as number | null ?? null,
        religionId: null,
        bloodGroup: values.bloodGroup as string | null ?? null,
        address: values.address as string | null ?? null,
        currentAddress: values.currentAddress as string | null ?? null,
        profileImage: null,
        isActive: (values.isActive as boolean) ?? true,
        expiryDateCivilNo: values.expiryDateCivilNo ? (values.expiryDateCivilNo as dayjs.Dayjs).format('YYYY-MM-DD') : null,
        passportNo: values.passportNo as string | null ?? null,
        expiryDatePassportNo: values.expiryDatePassportNo ? (values.expiryDatePassportNo as dayjs.Dayjs).format('YYYY-MM-DD') : null,
        closestRelativeName: values.closestRelativeName as string | null ?? null,
        closestRelativeNameAR: values.closestRelativeNameAR as string | null ?? null,
        relationWithRelative: values.relationWithRelative as string | null ?? null,
        relativeMobileNo: values.relativeMobileNo as string | null ?? null,
        departmentId: values.departmentId as number | null ?? null,
        jobTitleId: values.jobTitleId as number | null ?? null,
        gradeId: values.gradeId as number | null ?? null,
        locationId: values.locationId as number | null ?? null,
        actionBy: user.userId,
      }
      const res = await saveEmployee(payload)
      if (res.success) {
        message.success(empId ? t('employeeForm.updated') : t('employeeForm.created'))
        onSaved()
      } else {
        message.error(res.message)
      }
    } catch {
      message.error(t('employeeForm.saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  const maritalOptions = [
    { value: 1, label: t('employeeForm.single') },
    { value: 2, label: t('employeeForm.married') },
    { value: 3, label: t('employeeForm.divorced') },
    { value: 4, label: t('employeeForm.widowed') },
  ]

  const divider = (key: string) => (
    <Col span={24}>
      <Divider orientation="left" style={{ fontSize: 12, margin: '4px 0 8px' }}>
        {t(key)}
      </Divider>
    </Col>
  )

  return (
    <Modal
      title={empId ? t('employeeForm.editTitle') : t('employeeForm.addTitle')}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={saving}
      width={860}
      destroyOnHidden
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Row gutter={16}>

            {/* ── Name in English ─────────────────────────────────── */}
            {divider('employeeForm.sectionNameEN')}
            <Col span={6}>
              <Form.Item name="firstName" label={t('employeeForm.firstName')} rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="middleName" label={t('employeeForm.middleName')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="lastName" label={t('employeeForm.lastName')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="fourthName" label={t('employeeForm.fourthName')}>
                <Input />
              </Form.Item>
            </Col>

            {/* ── Name in Arabic ──────────────────────────────────── */}
            {divider('employeeForm.sectionNameAR')}
            <Col span={6}>
              <Form.Item name="firstNameAR" label={lang === 'ar' ? 'الاسم الأول' : 'First Name (AR)'} rules={[{ required: true }]}>
                <Input dir="rtl" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="middleNameAR" label={lang === 'ar' ? 'الاسم الأوسط' : 'Middle Name (AR)'}>
                <Input dir="rtl" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="lastNameAR" label={lang === 'ar' ? 'اسم العائلة' : 'Last Name (AR)'}>
                <Input dir="rtl" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="fourthNameAR" label={lang === 'ar' ? 'الاسم الرابع' : 'Fourth Name (AR)'}>
                <Input dir="rtl" />
              </Form.Item>
            </Col>

            {/* ── Personal Information ────────────────────────────── */}
            {divider('employeeForm.sectionPersonal')}
            <Col span={6}>
              <Form.Item name="fileNo" label={t('employeeForm.fileNo')} rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="civilNo" label={t('employeeForm.civilNo')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="expiryDateCivilNo" label={t('employeeForm.civilExpiry')}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="gender" label={t('employeeForm.gender')}>
                <Select options={[{ value: 'M', label: t('employeeForm.male') }, { value: 'F', label: t('employeeForm.female') }]} allowClear />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="dateOfBirth" label={t('employeeForm.dateOfBirth')}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="placeOfBirth" label={t('employeeForm.placeOfBirth')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="nationalityId" label={t('employeeForm.nationality')}>
                <Select showSearch optionFilterProp="label" options={nationalities.map((n) => ({ value: n.id, label: loc(n) }))} allowClear />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="maritalStatusId" label={t('employeeForm.maritalStatus')}>
                <Select options={maritalOptions} allowClear />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="bloodGroup" label={t('employeeForm.bloodGroup')}>
                <Select options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((v) => ({ value: v, label: v }))} allowClear />
              </Form.Item>
            </Col>

            {/* ── Passport ────────────────────────────────────────── */}
            {divider('employeeForm.sectionPassport')}
            <Col span={8}>
              <Form.Item name="passportNo" label={t('employeeForm.passportNo')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="expiryDatePassportNo" label={t('employeeForm.passportExpiry')}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>

            {/* ── Contact Information ─────────────────────────────── */}
            {divider('employeeForm.sectionContact')}
            <Col span={8}>
              <Form.Item name="emailId" label={t('employeeForm.email')} rules={[{ required: true }, { type: 'email' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="mobileNo" label={t('employeeForm.mobile')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="phoneNo" label={t('employeeForm.phone')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="address" label={t('employeeForm.permanentAddress')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="currentAddress" label={t('employeeForm.currentAddress')}>
                <Input />
              </Form.Item>
            </Col>

            {/* ── Emergency Contact ───────────────────────────────── */}
            {divider('employeeForm.sectionEmergency')}
            <Col span={6}>
              <Form.Item name="closestRelativeName" label={t('employeeForm.closestRelative')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="closestRelativeNameAR" label={lang === 'ar' ? 'اسم القريب (عربي)' : 'Relative Name (AR)'}>
                <Input dir="rtl" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="relationWithRelative" label={t('employeeForm.relation')}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="relativeMobileNo" label={t('employeeForm.relativePhone')}>
                <Input />
              </Form.Item>
            </Col>

            {/* ── Work Information ────────────────────────────────── */}
            {divider('employeeForm.sectionWork')}
            <Col span={6}>
              <Form.Item name="hireDate" label={t('employeeForm.hireDate')}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="departmentId" label={t('employeeForm.department')}>
                <Select
                  showSearch optionFilterProp="label"
                  options={departments.map((d) => ({
                    value: d.departmentId,
                    label: lang === 'ar' ? (d.departmentNameAR || d.departmentName) : d.departmentName,
                  }))}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="jobTitleId"
                label={lang === 'ar' ? 'المسمى الوظيفي' : `${t('employeeForm.jobTitle')} (المسمى الوظيفي)`}
              >
                <Select
                  showSearch optionFilterProp="label"
                  options={jobTitles.map((j) => ({
                    value: j.jobTitleId,
                    label: lang === 'ar' ? (j.jobTitleNameAR || j.jobTitleName) : j.jobTitleName,
                  }))}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="gradeId" label={t('employeeForm.grade')}>
                <Select
                  options={grades.map((g) => ({
                    value: g.gradeId,
                    label: lang === 'ar' ? (g.gradeNameAR || g.gradeName) : g.gradeName,
                  }))}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item
                name="locationId"
                label={lang === 'ar' ? 'موقع العمل' : `${t('employeeForm.location')} (موقع العمل)`}
              >
                <Select options={locations.map((l) => ({ value: l.id, label: loc(l) }))} allowClear />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="isActive" label={t('employeeForm.active')} valuePropName="checked" initialValue={true}>
                <Switch />
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  )
}
