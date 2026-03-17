import { PrismaClient, Role, PaymentStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  const hashedPassword = await bcrypt.hash('demo1234', 12)

  // Create demo school
  const school = await prisma.school.upsert({
    where: { id: 'demo-school-id' },
    update: {},
    create: {
      id: 'demo-school-id',
      name: 'École Privée Al Nour',
      address: '12 Rue Hassan II, Casablanca',
      phone: '+212 6 12 34 56 78',
      email: 'contact@alnour.ma',
      defaultMonthlyFee: 800,
    },
  })

  // Create director user
  const director = await prisma.user.upsert({
    where: { email: 'director@demo.com' },
    update: {},
    create: {
      name: 'Ahmed Benali',
      email: 'director@demo.com',
      password: hashedPassword,
      role: Role.DIRECTOR,
      schoolId: school.id,
    },
  })

  // Create admin user
  await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      name: 'Fatima Zahra',
      email: 'admin@demo.com',
      password: hashedPassword,
      role: Role.ADMIN,
      schoolId: school.id,
    },
  })

  // Create accountant user
  await prisma.user.upsert({
    where: { email: 'comptable@demo.com' },
    update: {},
    create: {
      name: 'Youssef Idrissi',
      email: 'comptable@demo.com',
      password: hashedPassword,
      role: Role.ACCOUNTANT,
      schoolId: school.id,
    },
  })

  // Create classes
  const classes = await Promise.all([
    prisma.class.upsert({
      where: { name_schoolId: { name: 'Maternelle', schoolId: school.id } },
      update: {},
      create: { name: 'Maternelle', schoolId: school.id },
    }),
    prisma.class.upsert({
      where: { name_schoolId: { name: 'CP - 1ère année', schoolId: school.id } },
      update: {},
      create: { name: 'CP - 1ère année', schoolId: school.id },
    }),
    prisma.class.upsert({
      where: { name_schoolId: { name: 'CE1 - 2ème année', schoolId: school.id } },
      update: {},
      create: { name: 'CE1 - 2ème année', schoolId: school.id },
    }),
    prisma.class.upsert({
      where: { name_schoolId: { name: 'CE2 - 3ème année', schoolId: school.id } },
      update: {},
      create: { name: 'CE2 - 3ème année', schoolId: school.id },
    }),
  ])

  // Student data
  const studentsData = [
    { firstName: 'Amine', lastName: 'Karimi', parentName: 'Hassan Karimi', parentPhone: '+212 6 11 22 33 44', monthlyFee: 800, classIndex: 0 },
    { firstName: 'Sara', lastName: 'Bensouda', parentName: 'Mohamed Bensouda', parentPhone: '+212 6 55 66 77 88', monthlyFee: 800, classIndex: 0 },
    { firstName: 'Yasmine', lastName: 'Tazi', parentName: 'Khalid Tazi', parentPhone: '+212 6 99 00 11 22', monthlyFee: 900, classIndex: 1 },
    { firstName: 'Omar', lastName: 'Filali', parentName: 'Abdellah Filali', parentPhone: '+212 6 33 44 55 66', monthlyFee: 900, classIndex: 1 },
    { firstName: 'Nour', lastName: 'Alaoui', parentName: 'Rachid Alaoui', parentPhone: '+212 6 77 88 99 00', monthlyFee: 900, classIndex: 1 },
    { firstName: 'Hamza', lastName: 'Raji', parentName: 'Said Raji', parentPhone: '+212 6 12 98 76 54', monthlyFee: 1000, classIndex: 2 },
    { firstName: 'Mariam', lastName: 'Naciri', parentName: 'Youssef Naciri', parentPhone: '+212 6 45 67 89 01', monthlyFee: 1000, classIndex: 2 },
    { firstName: 'Ilyas', lastName: 'Berrada', parentName: 'Tarik Berrada', parentPhone: '+212 6 23 45 67 89', monthlyFee: 1000, classIndex: 2 },
    { firstName: 'Lina', lastName: 'Chraibi', parentName: 'Nabil Chraibi', parentPhone: '+212 6 87 65 43 21', monthlyFee: 1100, classIndex: 3 },
    { firstName: 'Adam', lastName: 'Bennani', parentName: 'Karim Bennani', parentPhone: '+212 6 34 56 78 90', monthlyFee: 1100, classIndex: 3 },
    { firstName: 'Hana', lastName: 'Ouazzani', parentName: 'Ismail Ouazzani', parentPhone: '+212 6 56 78 90 12', monthlyFee: 1100, classIndex: 3 },
    { firstName: 'Sami', lastName: 'Qasim', parentName: 'Bilal Qasim', parentPhone: '+212 6 78 90 12 34', monthlyFee: 800, classIndex: 0 },
    { firstName: 'Rania', lastName: 'Mrani', parentName: 'Anas Mrani', parentPhone: '+212 6 90 12 34 56', monthlyFee: 900, classIndex: 1 },
    { firstName: 'Karim', lastName: 'Sefrioui', parentName: 'Mehdi Sefrioui', parentPhone: '+212 6 01 23 45 67', monthlyFee: 1000, classIndex: 2 },
    { firstName: 'Douaa', lastName: 'Lahlou', parentName: 'Omar Lahlou', parentPhone: '+212 6 13 24 35 46', monthlyFee: 1100, classIndex: 3 },
  ]

  const students = []
  for (const s of studentsData) {
    const student = await prisma.student.create({
      data: {
        firstName: s.firstName,
        lastName: s.lastName,
        parentName: s.parentName,
        parentPhone: s.parentPhone,
        monthlyFee: s.monthlyFee,
        classId: classes[s.classIndex].id,
        schoolId: school.id,
      },
    })
    students.push(student)
  }

  // Create payments for current school year (Sep 2025 - current)
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth() + 1
  const currentYear = currentDate.getFullYear()

  // School year months: Sep=9 to Jun=6
  const schoolYearMonths = [
    { month: 9, year: 2025 },
    { month: 10, year: 2025 },
    { month: 11, year: 2025 },
    { month: 12, year: 2025 },
    { month: 1, year: 2026 },
    { month: 2, year: 2026 },
    { month: 3, year: 2026 },
  ].filter(m => {
    const d = new Date(m.year, m.month - 1)
    return d <= currentDate
  })

  for (const student of students.slice(0, 10)) {
    for (const { month, year } of schoolYearMonths) {
      const rand = Math.random()
      let status: PaymentStatus
      let paidAt: Date | null = null

      if (rand < 0.65) {
        status = PaymentStatus.PAID
        paidAt = new Date(year, month - 1, Math.floor(Math.random() * 20) + 1)
      } else if (rand < 0.85) {
        status = PaymentStatus.PENDING
      } else {
        status = PaymentStatus.LATE
      }

      try {
        await prisma.payment.create({
          data: {
            studentId: student.id,
            schoolId: school.id,
            amount: student.monthlyFee,
            month,
            year,
            status,
            paidAt,
          },
        })
      } catch (e) {
        // ignore unique constraint errors
      }
    }
  }

  console.log('✅ Seed complete!')
  console.log('')
  console.log('Demo accounts:')
  console.log('  director@demo.com / demo1234  (Directeur)')
  console.log('  admin@demo.com / demo1234     (Admin)')
  console.log('  comptable@demo.com / demo1234 (Comptable)')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
