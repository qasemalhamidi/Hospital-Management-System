// Same Arabic/English strings as the original app, kept for a 1:1 UI match.
export const t = {
  ar: {
    dashboard: 'لوحة التحكم', patients: 'المرضى', doctors: 'الأطباء',
    appointments: 'المواعيد', records: 'السجلات الطبية', lab: 'المختبر',
    radiology: 'الأشعة', pharmacy: 'الصيدلية', billing: 'الفواتير',
    users: 'إدارة المستخدمين', signOut: 'تسجيل الخروج',
    systemName: 'نظام إدارة المستشفى',

    signIn: 'تسجيل الدخول', registerBtn: 'إنشاء حساب',
    emailLabel: 'البريد الإلكتروني', passwordLabel: 'كلمة المرور',
    noAccount: 'ليس لديك حساب؟', haveAccount: 'لديك حساب بالفعل؟',
    welcomeBack: 'مرحباً بعودتك',
    fullNameLabel: 'الاسم الكامل', phoneLabel: 'رقم الهاتف',
    confirmPassword: 'تأكيد كلمة المرور', roleLabel: 'الدور',
    createAccount: 'إنشاء حساب',

    admin: 'مدير النظام', doctor: 'طبيب', nurse: 'ممرض',
    receptionist: 'موظف استقبال', lab_technician: 'فني مختبر',
    pharmacist: 'صيدلاني', patient: 'مريض',

    registeredPatients: 'مرضى مسجلون', newPatientBtn: 'مريض جديد',
    searchPlaceholder: 'بحث بالاسم أو الرقم أو الهاتف...',
    noPatients: 'لا يوجد مرضى', patientId: 'رقم المريض',
    ageGender: 'العمر / الجنس', bloodType: 'فصيلة الدم',
    conditions: 'الحالات', actions: 'إجراءات',
    registerPatient: 'تسجيل مريض جديد',
    firstName: 'الاسم الأول', lastName: 'اسم العائلة',
    dateOfBirth: 'تاريخ الميلاد', gender: 'الجنس',
    male: 'ذكر', female: 'أنثى', other: 'آخر',
    address: 'العنوان', allergies: 'الحساسية',
    chronicDiseases: 'الأمراض المزمنة',
    notes: 'ملاحظات',
    cancel: 'إلغاء', save: 'حفظ', edit: 'تعديل', delete: 'حذف',
    view: 'عرض', years: 'سنة',

    // Doctors
    doctorsList: 'قائمة الأطباء', newDoctorBtn: 'طبيب جديد',
    specialization: 'التخصص', department: 'القسم', consultationFee: 'رسوم الكشف',
    workingHours: 'ساعات العمل', noDoctors: 'لا يوجد أطباء',

    // Appointments
    appointmentsList: 'قائمة المواعيد', newAppointmentBtn: 'موعد جديد',
    apptDate: 'التاريخ', apptTime: 'الوقت', status: 'الحالة', reason: 'السبب',
    noAppointments: 'لا يوجد مواعيد',
    pending: 'قيد الانتظار', confirmed: 'مؤكد', cancelled: 'ملغى',
    completed: 'مكتمل', no_show: 'لم يحضر',

    // Medical Records
    recordsList: 'السجلات الطبية', newRecordBtn: 'سجل جديد',
    visitDate: 'تاريخ الزيارة', chiefComplaint: 'الشكوى الرئيسية',
    diagnosis: 'التشخيص', treatment: 'العلاج', followUpDate: 'موعد المتابعة',
    prescriptions: 'الوصفات الطبية', medicineName: 'اسم الدواء',
    dosage: 'الجرعة', frequency: 'التكرار', duration: 'المدة',
    noRecords: 'لا يوجد سجلات',

    // Lab
    labTestsList: 'فحوصات المختبر', newLabTestBtn: 'فحص جديد',
    testType: 'نوع الفحص', testDate: 'تاريخ الفحص', result: 'النتيجة',
    normalRange: 'المعدل الطبيعي', unit: 'الوحدة',
    ordered: 'مطلوب', collected: 'تم السحب', processing: 'قيد المعالجة',
    noLabTests: 'لا يوجد فحوصات',

    // Radiology
    radiologyList: 'فحوصات الأشعة', newScanBtn: 'فحص جديد',
    scanType: 'نوع الأشعة', scanDate: 'تاريخ الأشعة', report: 'التقرير',
    scheduled: 'مجدول', noScans: 'لا يوجد فحوصات أشعة',

    // Pharmacy
    medicinesList: 'قائمة الأدوية', newMedicineBtn: 'دواء جديد',
    medicineNameCol: 'اسم الدواء', stock: 'المخزون', minStock: 'الحد الأدنى',
    price: 'السعر', expiryDate: 'تاريخ الانتهاء', category: 'الفئة',
    lowStock: 'مخزون منخفض', noMedicines: 'لا يوجد أدوية',

    // Billing
    invoicesList: 'قائمة الفواتير', newInvoiceBtn: 'فاتورة جديدة',
    invoiceNumber: 'رقم الفاتورة', issueDate: 'تاريخ الإصدار',
    total: 'الإجمالي', paidAmount: 'المبلغ المدفوع', balance: 'الرصيد',
    draft: 'مسودة', paid: 'مدفوع', partial: 'مدفوع جزئياً',
    addPayment: 'إضافة دفعة', amount: 'المبلغ', method: 'طريقة الدفع',
    cash: 'نقدي', card: 'بطاقة', insurance: 'تأمين', transfer: 'تحويل',
    noInvoices: 'لا يوجد فواتير',

    // Users management
    usersList: 'إدارة المستخدمين', newUserBtn: 'مستخدم جديد',
    noUsers: 'لا يوجد مستخدمين', isActive: 'نشط',

    // Dashboard analytics
    totalPatients: 'إجمالي المرضى', newThisMonth: 'جديد هذا الشهر',
    totalAppointments: 'إجمالي المواعيد', todayAppointments: 'مواعيد اليوم',
    completionRate: 'نسبة الإنجاز', totalRevenue: 'إجمالي الإيرادات',
    monthRevenue: 'إيرادات الشهر', pendingInvoicesLabel: 'فواتير معلقة',
    pendingLabTests: 'فحوصات مختبر معلقة', totalDoctors: 'إجمالي الأطباء',
    upcomingAppointments: 'المواعيد القادمة', appointmentsPerMonth: 'المواعيد شهرياً',
    loading: 'جاري التحميل...',
  },
  en: {
    dashboard: 'Dashboard', patients: 'Patients', doctors: 'Doctors',
    appointments: 'Appointments', records: 'Medical Records', lab: 'Lab',
    radiology: 'Radiology', pharmacy: 'Pharmacy', billing: 'Billing',
    users: 'User Management', signOut: 'Sign Out',
    systemName: 'Hospital Management System',

    signIn: 'Sign In', registerBtn: 'Create Account',
    emailLabel: 'Email address', passwordLabel: 'Password',
    noAccount: "Don't have an account?", haveAccount: 'Already have an account?',
    welcomeBack: 'Welcome back',
    fullNameLabel: 'Full name', phoneLabel: 'Phone number',
    confirmPassword: 'Confirm password', roleLabel: 'Role',
    createAccount: 'Create account',

    admin: 'Admin', doctor: 'Doctor', nurse: 'Nurse',
    receptionist: 'Receptionist', lab_technician: 'Lab Technician',
    pharmacist: 'Pharmacist', patient: 'Patient',

    registeredPatients: 'Registered Patients', newPatientBtn: 'New Patient',
    searchPlaceholder: 'Search by name, number or phone...',
    noPatients: 'No patients found', patientId: 'Patient ID',
    ageGender: 'Age / Gender', bloodType: 'Blood Type',
    conditions: 'Conditions', actions: 'Actions',
    registerPatient: 'Register New Patient',
    firstName: 'First name', lastName: 'Last name',
    dateOfBirth: 'Date of birth', gender: 'Gender',
    male: 'Male', female: 'Female', other: 'Other',
    address: 'Address', allergies: 'Allergies',
    chronicDiseases: 'Chronic diseases',
    notes: 'Notes',
    cancel: 'Cancel', save: 'Save', edit: 'Edit', delete: 'Delete',
    view: 'View', years: 'yrs',

    // Doctors
    doctorsList: 'Doctors', newDoctorBtn: 'New Doctor',
    specialization: 'Specialization', department: 'Department', consultationFee: 'Consultation Fee',
    workingHours: 'Working Hours', noDoctors: 'No doctors found',

    // Appointments
    appointmentsList: 'Appointments', newAppointmentBtn: 'New Appointment',
    apptDate: 'Date', apptTime: 'Time', status: 'Status', reason: 'Reason',
    noAppointments: 'No appointments found',
    pending: 'Pending', confirmed: 'Confirmed', cancelled: 'Cancelled',
    completed: 'Completed', no_show: 'No Show',

    // Medical Records
    recordsList: 'Medical Records', newRecordBtn: 'New Record',
    visitDate: 'Visit Date', chiefComplaint: 'Chief Complaint',
    diagnosis: 'Diagnosis', treatment: 'Treatment', followUpDate: 'Follow-up Date',
    prescriptions: 'Prescriptions', medicineName: 'Medicine Name',
    dosage: 'Dosage', frequency: 'Frequency', duration: 'Duration',
    noRecords: 'No records found',

    // Lab
    labTestsList: 'Lab Tests', newLabTestBtn: 'New Test',
    testType: 'Test Type', testDate: 'Test Date', result: 'Result',
    normalRange: 'Normal Range', unit: 'Unit',
    ordered: 'Ordered', collected: 'Collected', processing: 'Processing',
    noLabTests: 'No lab tests found',

    // Radiology
    radiologyList: 'Radiology', newScanBtn: 'New Scan',
    scanType: 'Scan Type', scanDate: 'Scan Date', report: 'Report',
    scheduled: 'Scheduled', noScans: 'No scans found',

    // Pharmacy
    medicinesList: 'Medicines', newMedicineBtn: 'New Medicine',
    medicineNameCol: 'Medicine Name', stock: 'Stock', minStock: 'Min. Stock',
    price: 'Price', expiryDate: 'Expiry Date', category: 'Category',
    lowStock: 'Low Stock', noMedicines: 'No medicines found',

    // Billing
    invoicesList: 'Invoices', newInvoiceBtn: 'New Invoice',
    invoiceNumber: 'Invoice #', issueDate: 'Issue Date',
    total: 'Total', paidAmount: 'Paid Amount', balance: 'Balance',
    draft: 'Draft', paid: 'Paid', partial: 'Partial',
    addPayment: 'Add Payment', amount: 'Amount', method: 'Method',
    cash: 'Cash', card: 'Card', insurance: 'Insurance', transfer: 'Transfer',
    noInvoices: 'No invoices found',

    // Users management
    usersList: 'User Management', newUserBtn: 'New User',
    noUsers: 'No users found', isActive: 'Active',

    // Dashboard analytics
    totalPatients: 'Total Patients', newThisMonth: 'New This Month',
    totalAppointments: 'Total Appointments', todayAppointments: "Today's Appointments",
    completionRate: 'Completion Rate', totalRevenue: 'Total Revenue',
    monthRevenue: 'This Month Revenue', pendingInvoicesLabel: 'Pending Invoices',
    pendingLabTests: 'Pending Lab Tests', totalDoctors: 'Total Doctors',
    upcomingAppointments: 'Upcoming Appointments', appointmentsPerMonth: 'Appointments per Month',
    loading: 'Loading...',
  },
} as const;

export type TranslationKey = keyof typeof t.en;
