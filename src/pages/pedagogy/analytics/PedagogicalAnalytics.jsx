import React, { useEffect, useState, useMemo } from 'react';
import { BarChart3, Users, GraduationCap, UserMinus, TrendingDown, TrendingUp, MapPin, BookOpen, User, Calendar, RotateCcw, LineChart, XCircle, ChevronDown, ChevronUp, Download, Award, DollarSign } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { PageHeader, StatCard, StatsGrid, Text, Heading, Caption, Small, Strong, Label, Stack, Flex, Inline, Grid, Card, Badge, Center, Select, Pagination } from '../../../components/ui';

export default function PedagogicalAnalytics() {
  const { academicRecords, students, fetchAcademicRecords, fetchStudents } = useApiStore();

  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedSection, setSelectedSection] = useState('all');
  const [selectedProgram, setSelectedProgram] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedGender, setSelectedGender] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedCertified, setSelectedCertified] = useState('all');
  const [selectedScholarship, setSelectedScholarship] = useState('all');
  const [selectedRepeating, setSelectedRepeating] = useState('all');
  const [selectedFailure, setSelectedFailure] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage] = useState(20);
  const [chartMetric, setChartMetric] = useState('total'); // total, active, graduated, dismissed, female, male
  const [showEvolutionTable, setShowEvolutionTable] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showScholarshipDetails, setShowScholarshipDetails] = useState(false);

  // Export functions
  const exportToCSV = (data, filename) => {
    const csv = data.map(row => Object.values(row).join(';')).join('\n');
    const headers = Object.keys(data[0]).join(';');
    const csvContent = headers + '\n' + csv;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const exportEvolutionData = () => {
    const data = evolutionData.map(d => ({
      'Annee': d.year,
      'Total': d.totalStudents,
      'Croissance': d.growthRate + '%',
      'Actifs': d.active,
      'Diplomes': d.graduated,
      'Abandons': d.dismissed,
      'Femmes': d.female,
      'Hommes': d.male,
      'Bourses (M FCFA)': (d.totalScholarshipAmount / 1000000).toFixed(2)
    }));
    exportToCSV(data, 'evolution-academique.csv');
  };

  const exportStudentsList = () => {
    const data = filteredStudentsList.map(s => ({
      'Matricule': s.matricule,
      'Nom': s.lastName,
      'Prenom': s.firstName,
      'Genre': s.gender || '-',
      'Programme': s.latestProgram || '-',
      'Section': s.latestSection || '-',
      'Annee': s.latestAcademicYear || '-',
      'Statut': s.latestStatus || '-',
      'Boursier': s.scholarship?.hasScholarship ? 'Oui' : 'Non',
      'Montant Bourse': s.scholarship?.hasScholarship ? s.scholarship.amount : 0,
      'Institution Bourse': s.scholarship?.institution || '-'
    }));
    exportToCSV(data, 'liste-etudiants.csv');
  };

  // Quick filter functions - toggle on/off when clicking same filter
  const applyQuickFilter = (filterType, value) => {
    setCurrentPage(1);
    if (filterType === 'status') {
      setSelectedStatus(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'gender') {
      setSelectedGender(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'program') {
      setSelectedProgram(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'section') {
      setSelectedSection(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'city') {
      setSelectedCity(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'certified') {
      setSelectedCertified(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'scholarship') {
      setSelectedScholarship(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'repeating') {
      setSelectedRepeating(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'failure') {
      setSelectedFailure(prev => prev === value ? 'all' : value);
    }
  };

  const clearAllFilters = () => {
    setSelectedYear('all');
    setSelectedSection('all');
    setSelectedProgram('all');
    setSelectedStatus('all');
    setSelectedGender('all');
    setSelectedCity('all');
    setSelectedCertified('all');
    setSelectedScholarship('all');
    setSelectedRepeating('all');
    setSelectedFailure('all');
    setCurrentPage(1);
  };

  useEffect(() => {
    fetchAcademicRecords();
    fetchStudents();
  }, []);

  // Extract unique values for filters
  const years = useMemo(() => {
    const unique = [...new Set(academicRecords.map(r => r.academicYear).filter(Boolean))];
    return unique.sort().reverse();
  }, [academicRecords]);

  const sections = useMemo(() => {
    const unique = [...new Set(academicRecords.map(r => r.section).filter(Boolean))];
    return unique.sort();
  }, [academicRecords]);

  const programs = useMemo(() => {
    const unique = [...new Set(academicRecords.map(r => r.program).filter(Boolean))];
    return unique.sort();
  }, [academicRecords]);

  // Filter records
  const filteredRecords = useMemo(() => {
    // Get scholarship student matricules if filter is active
    const scholarshipMatricules = selectedScholarship === 'true'
      ? new Set(students.filter(s => s.scholarship?.hasScholarship).map(s => s.matricule))
      : null;

    return academicRecords.filter(r => {
      if (selectedYear !== 'all' && r.academicYear !== selectedYear) return false;
      if (selectedSection !== 'all' && r.section !== selectedSection) return false;
      if (selectedProgram !== 'all' && r.program !== selectedProgram) return false;
      if (selectedStatus !== 'all' && r.status !== selectedStatus) return false;
      if (selectedCertified === 'true') {
        const decision = r.decision || '';
        const isCertified = decision.toLowerCase().includes('favorable') ||
                           decision.toLowerCase().includes('certifie') ||
                           decision.toLowerCase().includes('certifie');
        if (!isCertified) return false;
      }
      if (scholarshipMatricules && !scholarshipMatricules.has(r.matricule)) return false;
      if (selectedRepeating === 'true') {
        const pedaStatus = r.pedagogicalStatus || '';
        const isRepeating = pedaStatus.toLowerCase().includes('redoublement') ||
                           pedaStatus.toLowerCase().includes('redoublant');
        if (!isRepeating) return false;
      }
      if (selectedFailure === 'true') {
        const decision = r.decision || '';
        const isFailure = decision.toLowerCase().includes('echec') ||
                         decision.toLowerCase().includes('echec') ||
                         decision.toLowerCase().includes('defavorable') ||
                         decision.toLowerCase().includes('defavorable');
        if (!isFailure) return false;
      }
      return true;
    });
  }, [academicRecords, students, selectedYear, selectedSection, selectedProgram, selectedStatus, selectedCertified, selectedScholarship, selectedRepeating, selectedFailure]);

  // Distribution stats (always based on ALL records for filter options)
  const distributionStats = useMemo(() => {
    // By program
    const byProgram = academicRecords.reduce((acc, r) => {
      const prog = r.program || 'Unknown';
      acc[prog] = (acc[prog] || 0) + 1;
      return acc;
    }, {});

    // By city
    const byCity = academicRecords.reduce((acc, r) => {
      const city = r.city || 'Unknown';
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {});

    // By section
    const bySection = academicRecords.reduce((acc, r) => {
      const sec = r.section || 'Unknown';
      acc[sec] = (acc[sec] || 0) + 1;
      return acc;
    }, {});

    // By gender (from all unique students)
    const uniqueStudentMatricules = new Set(academicRecords.map(r => r.matricule));
    const studentsMap = new Map(students.map(s => [s.matricule, s]));
    const byGender = { M: 0, F: 0, Other: 0, Unknown: 0 };

    uniqueStudentMatricules.forEach(matricule => {
      const student = studentsMap.get(matricule);
      if (student && student.gender) {
        if (student.gender === 'M') byGender.M++;
        else if (student.gender === 'F') byGender.F++;
        else byGender.Other++;
      } else {
        byGender.Unknown++;
      }
    });

    return { byProgram, byCity, bySection, byGender };
  }, [academicRecords, students]);

  // Calculate stats
  const stats = useMemo(() => {
    const total = filteredRecords.length;
    const byStatus = {
      active: filteredRecords.filter(r => r.status === 'active').length,
      graduated: filteredRecords.filter(r => r.status === 'graduated').length,
      dismissed: filteredRecords.filter(r => r.status === 'dismissed').length,
      inactive: filteredRecords.filter(r => r.status === 'inactive').length,
      suspended: filteredRecords.filter(r => r.status === 'suspended').length,
    };

    // Get unique students
    const uniqueStudents = new Set(filteredRecords.map(r => r.matricule)).size;

    // By program (filtered)
    const byProgram = filteredRecords.reduce((acc, r) => {
      const prog = r.program || 'Unknown';
      acc[prog] = (acc[prog] || 0) + 1;
      return acc;
    }, {});

    // By city (filtered)
    const byCity = filteredRecords.reduce((acc, r) => {
      const city = r.city || 'Unknown';
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {});

    // By section (filtered)
    const bySection = filteredRecords.reduce((acc, r) => {
      const sec = r.section || 'Unknown';
      acc[sec] = (acc[sec] || 0) + 1;
      return acc;
    }, {});

    // By gender (filtered) - get unique students first
    const uniqueStudentMatriculesFiltered = new Set(filteredRecords.map(r => r.matricule));
    const studentsMap = new Map(students.map(s => [s.matricule, s]));
    const byGender = { M: 0, F: 0, Other: 0, Unknown: 0 };

    uniqueStudentMatriculesFiltered.forEach(matricule => {
      const student = studentsMap.get(matricule);
      if (student && student.gender) {
        if (student.gender === 'M') byGender.M++;
        else if (student.gender === 'F') byGender.F++;
        else byGender.Other++;
      } else {
        byGender.Unknown++;
      }
    });

    // Success rate (graduated / (graduated + dismissed))
    const completedStudents = byStatus.graduated + byStatus.dismissed;
    const successRate = completedStudents > 0 ? Math.round((byStatus.graduated / completedStudents) * 100) : 0;

    // Retention rate (active / (active + dismissed + inactive))
    const totalEnrolled = byStatus.active + byStatus.dismissed + byStatus.inactive;
    const retentionRate = totalEnrolled > 0 ? Math.round((byStatus.active / totalEnrolled) * 100) : 0;

    // Age calculation - reuse uniqueStudentMatriculesFiltered and studentsMap
    const ages = [];

    uniqueStudentMatriculesFiltered.forEach(matricule => {
      const student = studentsMap.get(matricule);
      // Calculate age if birthDate exists
      if (student && student.birthDate) {
        const birthDate = new Date(student.birthDate);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        if (age > 0 && age < 100) ages.push(age);
      }
    });

    // Age statistics
    const minAge = ages.length > 0 ? Math.min(...ages) : 0;
    const maxAge = ages.length > 0 ? Math.max(...ages) : 0;
    const avgAge = ages.length > 0 ? Math.round(ages.reduce((a, b) => a + b, 0) / ages.length) : 0;

    // Count repeating students (redoublants) - those with "Redoublement" in pedagogical status
    const repeatingCount = filteredRecords.filter(r => {
      const pedaStatus = r.pedagogicalStatus || '';
      return pedaStatus.toLowerCase().includes('redoublement') || pedaStatus.toLowerCase().includes('redoublant');
    }).length;

    // Count failures (echecs) - those with "Echec" or "defavorable" in decision CC
    const failureCount = filteredRecords.filter(r => {
      const decision = r.decision || '';
      return decision.toLowerCase().includes('echec') ||
             decision.toLowerCase().includes('echec') ||
             decision.toLowerCase().includes('defavorable') ||
             decision.toLowerCase().includes('defavorable');
    }).length;

    // Count certified (certifies) - Coding Academy students with "favorable" or "Certifie" in decision CC
    const certifiedCount = filteredRecords.filter(r => {
      const decision = r.decision || '';
      return decision.toLowerCase().includes('favorable') ||
             decision.toLowerCase().includes('certifie') ||
             decision.toLowerCase().includes('certifie');
    }).length;

    // Count by pedagogical status
    const byPedagogicalStatus = filteredRecords.reduce((acc, r) => {
      const status = r.pedagogicalStatus || 'Non specifie';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    // Scholarship statistics - based on unique students
    const scholarshipStudents = [];
    let totalScholarshipAmount = 0;
    const byInstitution = {};

    uniqueStudentMatriculesFiltered.forEach(matricule => {
      const student = studentsMap.get(matricule);
      if (student && student.scholarship && student.scholarship.hasScholarship) {
        scholarshipStudents.push(student);
        totalScholarshipAmount += student.scholarship.amount || 0;

        const institution = student.scholarship.institution || 'Non specifie';
        if (!byInstitution[institution]) {
          byInstitution[institution] = { count: 0, totalAmount: 0 };
        }
        byInstitution[institution].count++;
        byInstitution[institution].totalAmount += student.scholarship.amount || 0;
      }
    });

    const scholarshipCount = scholarshipStudents.length;
    const avgScholarshipAmount = scholarshipCount > 0 ? Math.round(totalScholarshipAmount / scholarshipCount) : 0;

    // Tuition/Payment statistics - based on unique students
    const tuitionStudents = [];
    let totalTuitionExpected = 0;
    let totalTuitionPaid = 0;
    const tuitionByStatus = { paid: 0, partial: 0, late: 0 };

    uniqueStudentMatriculesFiltered.forEach(matricule => {
      const student = studentsMap.get(matricule);
      if (student && (student.tuitionTotal || student.tuitionPaid)) {
        tuitionStudents.push(student);
        totalTuitionExpected += student.tuitionTotal || 0;
        totalTuitionPaid += student.tuitionPaid || 0;

        if (student.tuitionStatus === 'paid') tuitionByStatus.paid++;
        else if (student.tuitionStatus === 'partial') tuitionByStatus.partial++;
        else tuitionByStatus.late++;
      }
    });

    const tuitionCollectionRate = totalTuitionExpected > 0
      ? Math.round((totalTuitionPaid / totalTuitionExpected) * 100)
      : 0;

    return {
      total,
      byStatus,
      uniqueStudents,
      byProgram,
      byCity,
      bySection,
      byGender,
      byPedagogicalStatus,
      successRate,
      retentionRate,
      minAge,
      maxAge,
      avgAge,
      repeatingCount,
      failureCount,
      certifiedCount,
      scholarshipCount,
      totalScholarshipAmount,
      avgScholarshipAmount,
      byInstitution,
      // Tuition stats
      tuitionStudentCount: tuitionStudents.length,
      totalTuitionExpected,
      totalTuitionPaid,
      totalTuitionOutstanding: totalTuitionExpected - totalTuitionPaid,
      tuitionCollectionRate,
      tuitionByStatus
    };
  }, [filteredRecords, students]);

  // Evolution data by academic year (respects filters)
  const evolutionData = useMemo(() => {
    const studentsMap = new Map(students.map(s => [s.matricule, s]));

    // Use filtered records
    const byYear = filteredRecords.reduce((acc, record) => {
      const year = record.academicYear;
      if (!year) return acc;

      if (!acc[year]) {
        acc[year] = {
          year,
          active: 0,
          graduated: 0,
          dismissed: 0,
          inactive: 0,
          suspended: 0,
          uniqueStudents: new Set(),
          maleStudents: new Set(),
          femaleStudents: new Set(),
          scholarshipStudents: new Set(),
          totalScholarshipAmount: 0
        };
      }

      acc[year].uniqueStudents.add(record.matricule);

      // Add gender tracking and scholarship tracking
      const student = studentsMap.get(record.matricule);
      if (student) {
        if (student.gender === 'M') acc[year].maleStudents.add(record.matricule);
        if (student.gender === 'F') acc[year].femaleStudents.add(record.matricule);

        // Track scholarships (only count each student once per year)
        if (student.scholarship?.hasScholarship && !acc[year].scholarshipStudents.has(record.matricule)) {
          acc[year].scholarshipStudents.add(record.matricule);
          acc[year].totalScholarshipAmount += student.scholarship.amount || 0;
        }
      }

      if (record.status === 'active') acc[year].active++;
      if (record.status === 'graduated') acc[year].graduated++;
      if (record.status === 'dismissed') acc[year].dismissed++;
      if (record.status === 'inactive') acc[year].inactive++;
      if (record.status === 'suspended') acc[year].suspended++;

      return acc;
    }, {});

    // Convert to array and sort by year
    const yearlyData = Object.values(byYear)
      .sort((a, b) => a.year.localeCompare(b.year))
      .map((data, index, array) => {
        // Count unique students by status
        const uniqueByStatus = { active: 0, graduated: 0, dismissed: 0, inactive: 0, suspended: 0 };

        // For each unique student, take their latest status in this year
        const studentsByYear = filteredRecords.filter(r => r.academicYear === data.year);
        const studentStatuses = new Map();

        studentsByYear.forEach(record => {
          studentStatuses.set(record.matricule, record.status);
        });

        studentStatuses.forEach(status => {
          if (uniqueByStatus[status] !== undefined) {
            uniqueByStatus[status]++;
          }
        });

        const totalStudents = data.uniqueStudents.size;
        const maleCount = data.maleStudents.size;
        const femaleCount = data.femaleStudents.size;

        // Calculate growth rate vs previous year
        let growthRate = 0;
        if (index > 0) {
          const prevTotal = array[index - 1].uniqueStudents.size;
          if (prevTotal > 0) {
            growthRate = Math.round(((totalStudents - prevTotal) / prevTotal) * 100);
          }
        }

        // Calculate cumulative (total students ever enrolled up to this year)
        let cumulative = totalStudents;
        if (index > 0) {
          // Add all previous unique students
          const allPreviousStudents = new Set();
          array.slice(0, index + 1).forEach(yearData => {
            yearData.uniqueStudents.forEach(m => allPreviousStudents.add(m));
          });
          cumulative = allPreviousStudents.size;
        }

        return {
          year: data.year,
          totalStudents,
          cumulative,
          active: uniqueByStatus.active,
          graduated: uniqueByStatus.graduated,
          dismissed: uniqueByStatus.dismissed,
          inactive: uniqueByStatus.inactive,
          suspended: uniqueByStatus.suspended,
          male: maleCount,
          female: femaleCount,
          growthRate,
          scholarships: data.scholarshipStudents.size,
          totalScholarshipAmount: data.totalScholarshipAmount
        };
      });

    return yearlyData;
  }, [filteredRecords, students]);

  // Get unique students from filtered records with their latest info
  const filteredStudentsList = useMemo(() => {
    const uniqueMatricules = [...new Set(filteredRecords.map(r => r.matricule))];
    const studentsMap = new Map(students.map(s => [s.matricule, s]));

    return uniqueMatricules
      .map(matricule => {
        const student = studentsMap.get(matricule);
        const studentRecords = filteredRecords.filter(r => r.matricule === matricule);
        const latestRecord = studentRecords.sort((a, b) => b.academicYear.localeCompare(a.academicYear))[0];

        return {
          ...student,
          latestAcademicYear: latestRecord?.academicYear,
          latestSection: latestRecord?.section,
          latestProgram: latestRecord?.program,
          latestCity: latestRecord?.city,
          latestStatus: latestRecord?.status,
          totalRecords: studentRecords.length
        };
      })
      .filter(s => s) // Remove null entries
      .filter(s => {
        // Apply gender filter
        if (selectedGender !== 'all') {
          if (selectedGender === 'M' && s.gender !== 'M') return false;
          if (selectedGender === 'F' && s.gender !== 'F') return false;
          if (selectedGender === 'Unknown' && s.gender) return false;
        }
        // Apply city filter
        if (selectedCity !== 'all' && s.latestCity !== selectedCity) {
          return false;
        }
        return true;
      })
      .sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`));
  }, [filteredRecords, students, selectedGender, selectedCity]);

  // Pagination
  const totalPages = Math.ceil(filteredStudentsList.length / studentsPerPage);
  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = filteredStudentsList.slice(indexOfFirstStudent, indexOfLastStudent);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedYear, selectedSection, selectedProgram, selectedStatus, selectedCertified, selectedScholarship, selectedRepeating, selectedFailure]);

  return (
    <Stack gap={6} className="p-8">
      {/* Header */}
      <PageHeader
        title="Tableau de Bord Pedagogique"
        subtitle={`Analyse des donnees academiques - ${academicRecords.length} enregistrements totaux`}
      />

      {/* Filters */}
      <Card>
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Heading level={4}>Filtres</Heading>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            {showAdvancedFilters ? <ChevronUp size={14} strokeWidth={1.5} /> : <ChevronDown size={14} strokeWidth={1.5} />}
            {showAdvancedFilters ? 'Masquer' : 'Afficher'} filtres avances
          </button>
        </Flex>
        <Stack gap={4} className="p-5">
          <Flex wrap gap={4} align="end">
            {/* Year Filter */}
            <Stack gap={1}>
              <Label className="block mb-1.5">
                Annee academique
              </Label>
              <Select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                <option value="all">Toutes</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </Select>
            </Stack>

            {/* Section Filter */}
            <Stack gap={1}>
              <Label className="block mb-1.5">
                Section
              </Label>
              <Select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
              >
                <option value="all">Toutes</option>
                {sections.map(section => (
                  <option key={section} value={section}>{section}</option>
                ))}
              </Select>
            </Stack>

            {/* Program Filter */}
            <Stack gap={1}>
              <Label className="block mb-1.5">
                Programme
              </Label>
              <Select
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
              >
                <option value="all">Tous</option>
                {programs.map(program => (
                  <option key={program} value={program}>{program}</option>
                ))}
              </Select>
            </Stack>

            {/* Status Filter */}
            <Stack gap={1}>
              <Label className="block mb-1.5">
                Statut
              </Label>
              <Select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="all">Tous</option>
                <option value="active">Inscrit</option>
                <option value="graduated">Diplome</option>
                <option value="dismissed">Abandon / Exclu</option>
                <option value="inactive">Sortie / Mobilite</option>
                <option value="suspended">Suspendu</option>
              </Select>
            </Stack>

            {/* Clear Filters Button */}
            <button
              onClick={clearAllFilters}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              title="Reinitialiser tous les filtres"
            >
              <RotateCcw size={14} strokeWidth={1.5} />
              Reinitialiser
            </button>
          </Flex>
        </Stack>
      </Card>

      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <>
          {/* Stats Cards - Using StatCard component */}
          <Card>
            <Stack gap={0} className="px-5 py-4 border-b border-gray-100">
              <Heading level={4}>Statistiques rapides</Heading>
            </Stack>
            <Grid columns={6} gap={4} className="p-5">
              {/* Row 1: Status filters */}
              <button
                onClick={() => { setSelectedStatus('all'); setSelectedGender('all'); setCurrentPage(1); }}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedStatus === 'all' && selectedGender === 'all' ? 'ring-1 ring-primary-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={Users} label="Total" value={stats.total} subValue={`${stats.uniqueStudents} uniques`} color="blue" />
              </button>

              <button
                onClick={() => applyQuickFilter('status', 'active')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedStatus === 'active' ? 'ring-1 ring-emerald-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={Users} label="Inscrits" value={stats.byStatus.active} subValue={`${stats.total > 0 ? Math.round((stats.byStatus.active / stats.total) * 100) : 0}%`} color="green" />
              </button>

              <button
                onClick={() => applyQuickFilter('status', 'graduated')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedStatus === 'graduated' ? 'ring-1 ring-violet-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={GraduationCap} label="Diplomes" value={stats.byStatus.graduated} subValue={`${stats.total > 0 ? Math.round((stats.byStatus.graduated / stats.total) * 100) : 0}%`} color="purple" />
              </button>

              <button
                onClick={() => applyQuickFilter('status', 'dismissed')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedStatus === 'dismissed' ? 'ring-1 ring-red-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={UserMinus} label="Abandons" value={stats.byStatus.dismissed} subValue={`${stats.total > 0 ? Math.round((stats.byStatus.dismissed / stats.total) * 100) : 0}%`} color="red" />
              </button>

              <button
                onClick={() => applyQuickFilter('status', 'inactive')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedStatus === 'inactive' ? 'ring-1 ring-amber-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={TrendingDown} label="Sorties" value={stats.byStatus.inactive} subValue={`${stats.total > 0 ? Math.round((stats.byStatus.inactive / stats.total) * 100) : 0}%`} color="orange" />
              </button>

              <button
                onClick={() => applyQuickFilter('certified', 'true')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedCertified === 'true' ? 'ring-1 ring-cyan-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={Award} label="Certifies" value={stats.certifiedCount} subValue={stats.total > 0 ? `${Math.round((stats.certifiedCount / stats.total) * 100)}%` : ''} color="blue" />
              </button>

              {/* Row 2: Performance metrics (non-clickable) */}
              <Card className="p-3" title="Metrique informative">
                <StatCard icon={TrendingUp} label="Reussite" value={`${stats.successRate}%`} subValue={`${stats.byStatus.graduated} diplomes`} color="green" />
              </Card>

              <Card className="p-3" title="Metrique informative">
                <StatCard icon={Users} label="Retention" value={`${stats.retentionRate}%`} subValue={`${stats.byStatus.active} actifs`} color="blue" />
              </Card>

              <Card className="p-3" title="Metrique informative">
                <StatCard icon={Calendar} label="Age moyen" value={`${stats.avgAge} ans`} subValue={`${stats.minAge} - ${stats.maxAge} ans`} color="purple" />
              </Card>

              <button
                onClick={() => applyQuickFilter('repeating', 'true')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedRepeating === 'true' ? 'ring-1 ring-amber-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={RotateCcw} label="Redoublants" value={stats.repeatingCount} subValue={stats.total > 0 ? `${Math.round((stats.repeatingCount / stats.total) * 100)}%` : ''} color="orange" />
              </button>

              <button
                onClick={() => applyQuickFilter('failure', 'true')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedFailure === 'true' ? 'ring-1 ring-red-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={XCircle} label="Echecs" value={stats.failureCount} subValue={stats.total > 0 ? `${Math.round((stats.failureCount / stats.total) * 100)}%` : ''} color="red" />
              </button>

              <button
                onClick={() => applyQuickFilter('scholarship', 'true')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedScholarship === 'true' ? 'ring-1 ring-green-500' : ''
                }`}
                title="Cliquer pour filtrer"
              >
                <StatCard icon={DollarSign} label="Boursiers" value={stats.scholarshipCount} subValue={stats.uniqueStudents > 0 ? `${Math.round((stats.scholarshipCount / stats.uniqueStudents) * 100)}%` : ''} color="green" />
              </button>
            </Grid>
          </Card>

          {/* Distribution Charts - Row 1 */}
          <Grid columns={4} gap={4}>
            {/* By Program */}
            <Card>
              <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
                <BookOpen className="text-primary-600" size={14} strokeWidth={1.5} />
                <Heading level={4}>Par Programme</Heading>
              </Inline>
              <Stack gap={2} className="p-4">
                {Object.keys(distributionStats.byProgram)
                  .sort((a, b) => (distributionStats.byProgram[b] || 0) - (distributionStats.byProgram[a] || 0))
                  .map((program) => {
                    const filteredCount = stats.byProgram[program] || 0;
                    const totalCount = distributionStats.byProgram[program] || 0;
                    return (
                      <button
                        key={program}
                        onClick={() => applyQuickFilter('program', program)}
                        className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                          selectedProgram === program ? 'bg-gray-50 ring-1 ring-primary-500' : ''
                        }`}
                      >
                        <Small className="flex-1 text-left">{program}</Small>
                        <Inline gap={2}>
                          <div className="w-20 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-primary-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <Text variant="value" className="w-8 text-right">{filteredCount}</Text>
                        </Inline>
                      </button>
                    );
                  })}
              </Stack>
            </Card>

            {/* By City */}
            <Card>
              <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
                <MapPin className="text-emerald-600" size={14} strokeWidth={1.5} />
                <Heading level={4}>Par Ville</Heading>
              </Inline>
              <Stack gap={2} className="p-4">
                {Object.keys(distributionStats.byCity)
                  .sort((a, b) => (distributionStats.byCity[b] || 0) - (distributionStats.byCity[a] || 0))
                  .map((city) => {
                    const filteredCount = stats.byCity[city] || 0;
                    const totalCount = distributionStats.byCity[city] || 0;
                    return (
                      <button
                        key={city}
                        onClick={() => applyQuickFilter('city', city)}
                        className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                          selectedCity === city ? 'bg-gray-50 ring-1 ring-emerald-500' : ''
                        }`}
                      >
                        <Small className="flex-1 text-left">{city}</Small>
                        <Inline gap={2}>
                          <div className="w-20 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-emerald-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <Text variant="value" className="w-8 text-right">{filteredCount}</Text>
                        </Inline>
                      </button>
                    );
                  })}
              </Stack>
            </Card>

            {/* By Section */}
            <Card>
              <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
                <BarChart3 className="text-violet-600" size={14} strokeWidth={1.5} />
                <Heading level={4}>Par Section</Heading>
              </Inline>
              <Stack gap={2} className="p-4">
                {Object.keys(distributionStats.bySection)
                  .sort((a, b) => a.localeCompare(b))
                  .map((section) => {
                    const filteredCount = stats.bySection[section] || 0;
                    const totalCount = distributionStats.bySection[section] || 0;
                    return (
                      <button
                        key={section}
                        onClick={() => applyQuickFilter('section', section)}
                        className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                          selectedSection === section ? 'bg-gray-50 ring-1 ring-violet-500' : ''
                        }`}
                      >
                        <Small className="flex-1 text-left">{section}</Small>
                        <Inline gap={2}>
                          <div className="w-20 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-violet-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <Text variant="value" className="w-8 text-right">{filteredCount}</Text>
                        </Inline>
                      </button>
                    );
                  })}
              </Stack>
            </Card>

            {/* By Gender */}
            <Card>
              <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
                <User className="text-pink-600" size={14} strokeWidth={1.5} />
                <Heading level={4}>Par Genre</Heading>
              </Inline>
              <Stack gap={2} className="p-4">
                {(() => {
                  const totalGenderCount = Object.values(distributionStats.byGender).reduce((sum, count) => sum + count, 0);
                  const filteredTotalGenderCount = Object.values(stats.byGender).reduce((sum, count) => sum + count, 0);
                  return [
                    { label: 'Hommes', key: 'M', color: 'bg-blue-500' },
                    { label: 'Femmes', key: 'F', color: 'bg-pink-500' },
                    { label: 'Autre', key: 'Other', color: 'bg-purple-500' },
                    { label: 'Non specifie', key: 'Unknown', color: 'bg-gray-400' }
                  ]
                    .filter(({ key }) => distributionStats.byGender[key] > 0)
                    .map(({ label, key, color }) => {
                      const filteredCount = stats.byGender[key] || 0;
                      const totalCount = distributionStats.byGender[key] || 0;
                      return (
                        <button
                          key={key}
                          onClick={() => applyQuickFilter('gender', key)}
                          className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                            selectedGender === key ? 'bg-gray-50 ring-1 ring-primary-500' : ''
                          }`}
                        >
                          <Small className="flex-1 text-left">{label}</Small>
                          <Inline gap={2}>
                            <div className="w-20 bg-gray-100 rounded-full h-1.5">
                              <div
                                className={`${color} h-1.5 rounded-full`}
                                style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                              />
                            </div>
                            <Text variant="value" className="w-8 text-right">
                              {filteredCount}
                            </Text>
                          </Inline>
                        </button>
                      );
                    });
                })()}
                {(() => {
                  const filteredTotalGenderCount = Object.values(stats.byGender).reduce((sum, count) => sum + count, 0);
                  const filteredFemaleCount = stats.byGender.F || 0;
                  return filteredTotalGenderCount > 0 && (
                    <Stack gap={0} className="pt-3 mt-3 border-t border-gray-100">
                      <Small muted>
                        {filteredFemaleCount > 0 && `${Math.round((filteredFemaleCount / filteredTotalGenderCount) * 100)}% de femmes`}
                      </Small>
                    </Stack>
                  );
                })()}
              </Stack>
            </Card>
          </Grid>

          {/* Scholarship Distribution */}
          {stats.scholarshipCount > 0 && (
            <Card>
              <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
                <Inline gap={2}>
                  <DollarSign className="text-green-600" size={14} strokeWidth={1.5} />
                  <Heading level={4}>Bourses par Institution</Heading>
                </Inline>
                <button
                  onClick={() => setShowScholarshipDetails(!showScholarshipDetails)}
                  className="text-sm text-primary-600 hover:text-primary-700"
                  title={showScholarshipDetails ? 'Masquer' : 'Afficher'}
                >
                  {showScholarshipDetails ? <ChevronUp size={14} strokeWidth={1.5} /> : <ChevronDown size={14} strokeWidth={1.5} />}
                </button>
              </Flex>
              {showScholarshipDetails && (
                <Stack gap={2} className="p-4">
                {Object.entries(stats.byInstitution)
                  .sort((a, b) => b[1].count - a[1].count)
                  .map(([institution, data]) => (
                    <Flex
                      key={institution}
                      justify="between"
                      className="p-2 rounded-lg hover:bg-gray-50"
                    >
                      <Stack gap={0} className="flex-1">
                        <Text variant="value">{institution}</Text>
                        <Small muted>
                          {data.count} boursier{data.count > 1 ? 's' : ''} - {(data.totalAmount / 1000000).toFixed(1)}M FCFA
                        </Small>
                      </Stack>
                      <Strong className="text-green-600">
                        {Math.round(data.totalAmount / data.count / 1000)}k
                      </Strong>
                    </Flex>
                  ))}
                <Stack gap={1} className="pt-3 mt-3 border-t border-gray-100">
                  <Flex justify="between">
                    <Small>Total</Small>
                    <Strong>
                      {(stats.totalScholarshipAmount / 1000000).toFixed(1)}M FCFA
                    </Strong>
                  </Flex>
                  <Flex justify="between">
                    <Small>Moyenne</Small>
                    <Strong>
                      {(stats.avgScholarshipAmount / 1000).toFixed(0)}k FCFA
                    </Strong>
                  </Flex>
                </Stack>
              </Stack>
              )}
            </Card>
          )}

          {/* Tuition/Financial Statistics */}
          {stats.tuitionStudentCount > 0 && (
            <Card>
              <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
                <Inline gap={2}>
                  <DollarSign className="text-blue-600" size={14} strokeWidth={1.5} />
                  <Heading level={4}>Situation Financiere (Scolarite)</Heading>
                </Inline>
              </Flex>
              <Grid columns={4} gap={4} className="p-5">
                {/* Collection Rate */}
                <Card className="p-4 text-center">
                  <div className="relative w-20 h-20 mx-auto mb-3">
                    <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
                      <circle
                        cx="18" cy="18" r="15.9"
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="3"
                      />
                      <circle
                        cx="18" cy="18" r="15.9"
                        fill="none"
                        stroke={stats.tuitionCollectionRate >= 80 ? '#22c55e' : stats.tuitionCollectionRate >= 60 ? '#f59e0b' : '#ef4444'}
                        strokeWidth="3"
                        strokeDasharray={`${stats.tuitionCollectionRate} 100`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xl font-bold">
                      {stats.tuitionCollectionRate}%
                    </span>
                  </div>
                  <Text variant="value">Taux de recouvrement</Text>
                </Card>

                {/* Total Expected */}
                <Card className="p-4 text-center bg-blue-50">
                  <Heading level={2} className="text-blue-600">
                    {(stats.totalTuitionExpected / 1000000).toFixed(1)}M
                  </Heading>
                  <Text variant="value">Attendu (FCFA)</Text>
                  <Small muted>{stats.tuitionStudentCount} etudiants</Small>
                </Card>

                {/* Total Paid */}
                <Card className="p-4 text-center bg-green-50">
                  <Heading level={2} className="text-green-600">
                    {(stats.totalTuitionPaid / 1000000).toFixed(1)}M
                  </Heading>
                  <Text variant="value">Collecte (FCFA)</Text>
                  <Small muted>{stats.tuitionByStatus.paid} soldes</Small>
                </Card>

                {/* Outstanding */}
                <Card className="p-4 text-center bg-amber-50">
                  <Heading level={2} className="text-amber-600">
                    {(stats.totalTuitionOutstanding / 1000000).toFixed(1)}M
                  </Heading>
                  <Text variant="value">Impaye (FCFA)</Text>
                  <Small muted>{stats.tuitionByStatus.late + stats.tuitionByStatus.partial} en cours</Small>
                </Card>
              </Grid>

              {/* Payment Status Distribution */}
              <Stack gap={2} className="px-5 pb-5">
                <Flex justify="between" className="p-2 rounded-lg hover:bg-gray-50">
                  <Inline gap={2}>
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <Small>Soldes (100% paye)</Small>
                  </Inline>
                  <Strong className="text-green-600">{stats.tuitionByStatus.paid}</Strong>
                </Flex>
                <Flex justify="between" className="p-2 rounded-lg hover:bg-gray-50">
                  <Inline gap={2}>
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <Small>Partiels (en cours)</Small>
                  </Inline>
                  <Strong className="text-amber-600">{stats.tuitionByStatus.partial}</Strong>
                </Flex>
                <Flex justify="between" className="p-2 rounded-lg hover:bg-gray-50">
                  <Inline gap={2}>
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <Small>En retard</Small>
                  </Inline>
                  <Strong className="text-red-600">{stats.tuitionByStatus.late}</Strong>
                </Flex>
              </Stack>
            </Card>
          )}
        </>
      )}

      {/* Evolution Chart */}
      <Card>
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Inline gap={2}>
            <LineChart className="text-primary-600" size={14} strokeWidth={1.5} />
            <Heading level={4}>Evolution par Annee Academique</Heading>
          </Inline>

          {/* Metric Selector */}
          <Inline gap={3}>
            <Label>Metrique:</Label>
            <Select
              value={chartMetric}
              onChange={(e) => setChartMetric(e.target.value)}
            >
              <option value="total">Total Etudiants</option>
              <option value="active">Inscrits (Actifs)</option>
              <option value="graduated">Diplomes</option>
              <option value="dismissed">Abandons</option>
              <option value="female">Femmes</option>
              <option value="male">Hommes</option>
              <option value="scholarships">Total Bourses (FCFA)</option>
            </Select>
          </Inline>
        </Flex>
        <Stack gap={4} className="p-5">

        {evolutionData.length > 0 ? (
          <Stack gap={6}>
            {/* Chart */}
            <div className="relative h-80">
              {/* Calculate max for Y-axis based on selected metric */}
              {(() => {
                // Get values for selected metric
                const values = evolutionData.map(d => {
                  switch(chartMetric) {
                    case 'total': return d.totalStudents;
                    case 'active': return d.active;
                    case 'graduated': return d.graduated;
                    case 'dismissed': return d.dismissed;
                    case 'female': return d.female;
                    case 'male': return d.male;
                    case 'scholarships': return d.totalScholarshipAmount;
                    default: return d.totalStudents;
                  }
                });

                const maxValue = Math.max(...values);
                // For scholarships, round to nearest million; for others, round to nearest 100
                const yMax = chartMetric === 'scholarships'
                  ? Math.ceil(maxValue / 1000000) * 1000000 || 1000000
                  : Math.ceil(maxValue / 100) * 100 || 100;

                // Color based on metric
                const barColor = {
                  total: 'bg-primary-500 hover:bg-primary-600',
                  active: 'bg-emerald-500 hover:bg-emerald-600',
                  graduated: 'bg-violet-500 hover:bg-violet-600',
                  dismissed: 'bg-red-500 hover:bg-red-600',
                  female: 'bg-pink-500 hover:bg-pink-600',
                  male: 'bg-blue-500 hover:bg-blue-600',
                  scholarships: 'bg-green-500 hover:bg-green-600'
                }[chartMetric];

                const metricLabel = {
                  total: 'Total',
                  active: 'Actifs',
                  graduated: 'Diplomes',
                  dismissed: 'Abandons',
                  female: 'Femmes',
                  male: 'Hommes',
                  scholarships: 'Bourses'
                }[chartMetric];

                return (
                  <>
                    {/* Y-axis labels */}
                    <Stack gap={0} className="absolute left-0 top-0 bottom-12 w-16" justify="between">
                      <Caption>{chartMetric === 'scholarships' ? `${(yMax / 1000000).toFixed(0)}M` : yMax}</Caption>
                      <Caption>{chartMetric === 'scholarships' ? `${(yMax * 0.75 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.75)}</Caption>
                      <Caption>{chartMetric === 'scholarships' ? `${(yMax * 0.5 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.5)}</Caption>
                      <Caption>{chartMetric === 'scholarships' ? `${(yMax * 0.25 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.25)}</Caption>
                      <Caption>0</Caption>
                    </Stack>

                    {/* Chart area */}
                    <div className="absolute left-20 right-0 top-0 bottom-12">
                      {/* Horizontal grid lines */}
                      <div className="absolute inset-0">
                        {[0, 25, 50, 75, 100].map(percent => (
                          <div
                            key={percent}
                            className="absolute w-full bg-gray-200 h-px"
                            style={{ bottom: `${percent}%` }}
                          />
                        ))}
                      </div>

                      {/* Bars */}
                      <div className="absolute inset-0 px-4 flex items-end justify-around gap-2">
                        {evolutionData.map((d, i) => {
                          const value = values[i];
                          const barHeight = (value / yMax) * 100;
                          const barWidthPercent = Math.max(40 / evolutionData.length, 2);

                          // Calculate growth rate for current metric
                          let metricGrowthRate = 0;
                          if (i > 0) {
                            const prevValue = values[i - 1];
                            if (prevValue > 0) {
                              metricGrowthRate = Math.round(((value - prevValue) / prevValue) * 100);
                            }
                          }

                          return (
                            <div
                              key={d.year}
                              className="relative flex flex-col items-center justify-end"
                              style={{ width: `${barWidthPercent}%`, height: '100%' }}
                            >
                              {/* Growth label - positioned to the left at mid-height */}
                              {metricGrowthRate !== 0 && i > 0 && (
                                <div
                                  className="absolute -left-8 whitespace-nowrap"
                                  style={{
                                    bottom: `${barHeight / 2}%`,
                                    transform: 'translateY(50%)',
                                  }}
                                >
                                  <Strong className={metricGrowthRate > 0 ? 'text-emerald-600' : 'text-red-600'}>
                                    {metricGrowthRate > 0 ? '+' : ''}{metricGrowthRate}%
                                  </Strong>
                                </div>
                              )}

                              {/* Value label on top of bar */}
                              <div
                                className="absolute left-1/2 -translate-x-1/2"
                                style={{
                                  bottom: `calc(${barHeight}% + 4px)`
                                }}
                              >
                                <Strong className="text-gray-700 whitespace-nowrap">
                                  {chartMetric === 'scholarships'
                                    ? `${(value / 1000000).toFixed(1)}M`
                                    : value
                                  }
                                </Strong>
                              </div>

                              {/* Bar */}
                              <div
                                className={`w-full ${barColor} transition-all cursor-pointer rounded-t-lg`}
                                style={{ height: `${barHeight}%`, minHeight: value > 0 ? '4px' : '0' }}
                                title={`${d.year}: ${chartMetric === 'scholarships' ? `${(value / 1000000).toFixed(2)}M FCFA` : value} ${metricLabel.toLowerCase()}`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* X-axis labels */}
                    <Flex justify="around" align="start" className="absolute left-20 right-0 bottom-0 h-12 pt-2">
                      {evolutionData.map((d) => (
                        <Small key={d.year} className="text-center" style={{ width: `${Math.max(40 / evolutionData.length, 2)}%` }}>
                          {d.year}
                        </Small>
                      ))}
                    </Flex>
                  </>
                );
              })()}
            </div>

            {/* Toggle and Export buttons */}
            <Flex justify="between" className="pt-6">
              <button
                onClick={() => setShowEvolutionTable(!showEvolutionTable)}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                {showEvolutionTable ? <ChevronUp size={14} strokeWidth={1.5} /> : <ChevronDown size={14} strokeWidth={1.5} />}
                {showEvolutionTable ? 'Masquer' : 'Afficher'} les donnees
              </button>
              <button
                onClick={exportEvolutionData}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                <Download size={14} strokeWidth={1.5} />
                Exporter CSV
              </button>
            </Flex>

            {/* Data table */}
            {showEvolutionTable && (
              <Stack gap={0} className="overflow-x-auto mt-4">
                <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Annee</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Total</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Croissance</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Actifs</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Diplomes</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Abandons</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Femmes</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Hommes</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Bourses (M)</th>
                  </tr>
                </thead>
                <tbody>
                  {evolutionData.map((d) => (
                    <tr key={d.year} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4"><Text variant="value">{d.year}</Text></td>
                      <td className="py-3 px-4 text-right"><Strong>{d.totalStudents}</Strong></td>
                      <td className="py-3 px-4 text-right">
                        {d.growthRate !== 0 ? (
                          <Text variant="value" className={d.growthRate > 0 ? 'text-emerald-600' : 'text-red-600'}>
                            {d.growthRate > 0 ? '+' : ''}{d.growthRate}%
                          </Text>
                        ) : (
                          <Caption>-</Caption>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right"><Text variant="value" className="text-emerald-600">{d.active}</Text></td>
                      <td className="py-3 px-4 text-right"><Text variant="value" className="text-violet-600">{d.graduated}</Text></td>
                      <td className="py-3 px-4 text-right"><Text variant="value" className="text-red-600">{d.dismissed}</Text></td>
                      <td className="py-3 px-4 text-right"><Text variant="value" className="text-pink-600">{d.female}</Text></td>
                      <td className="py-3 px-4 text-right"><Text variant="value" className="text-blue-600">{d.male}</Text></td>
                      <td className="py-3 px-4 text-right"><Text variant="value" className="text-green-600">
                        {(d.totalScholarshipAmount / 1000000).toFixed(2)}
                      </Text></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Stack>
            )}
          </Stack>
        ) : (
          <Center className="py-12">
            <Caption>Aucune donnee d'evolution disponible</Caption>
          </Center>
        )}
        </Stack>
      </Card>

      {/* Students List */}
      <Card>
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Heading level={4}>
            Liste des Etudiants ({filteredStudentsList.length})
          </Heading>
          <Inline gap={4}>
            <button
              onClick={exportStudentsList}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              <Download size={14} strokeWidth={1.5} />
              Exporter CSV
            </button>
            <Caption>
              Page {currentPage} / {totalPages || 1}
            </Caption>
          </Inline>
        </Flex>
        <Stack gap={4} className="p-5">

        {currentStudents.length === 0 ? (
          <Center className="py-12">
            <Caption>Aucun etudiant ne correspond aux filtres selectionnes</Caption>
          </Center>
        ) : (
          <Stack gap={6}>
            <Stack gap={0} className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Matricule</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Prenom</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Genre</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Programme</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Section</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Annee</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Statut</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Bourse</th>
                  </tr>
                </thead>
                <tbody>
                  {currentStudents.map((student) => (
                    <tr key={student.matricule} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4"><Small className="font-mono">{student.matricule?.split('@')[0]}</Small></td>
                      <td className="py-3 px-4"><Strong>{student.lastName}</Strong></td>
                      <td className="py-3 px-4"><Text variant="body">{student.firstName}</Text></td>
                      <td className="py-3 px-4">
                        {student.gender === 'M' ? (
                          <Badge className="px-2 py-1 rounded-full bg-blue-500/10 text-blue-600">M</Badge>
                        ) : student.gender === 'F' ? (
                          <Badge className="px-2 py-1 rounded-full bg-pink-500/10 text-pink-600">F</Badge>
                        ) : (
                          <Caption>-</Caption>
                        )}
                      </td>
                      <td className="py-3 px-4"><Text variant="body" muted>{student.latestProgram}</Text></td>
                      <td className="py-3 px-4"><Text variant="body" muted>{student.latestSection || '-'}</Text></td>
                      <td className="py-3 px-4"><Text variant="body" muted>{student.latestAcademicYear}</Text></td>
                      <td className="py-3 px-4">
                        <Badge className={`px-2 py-1 rounded-full font-medium ${
                          student.latestStatus === 'active' ? 'bg-emerald-500/10 text-emerald-600' :
                          student.latestStatus === 'graduated' ? 'bg-violet-500/10 text-violet-600' :
                          student.latestStatus === 'dismissed' ? 'bg-red-500/10 text-red-600' :
                          student.latestStatus === 'inactive' ? 'bg-amber-500/10 text-amber-600' :
                          'bg-gray-500/10 text-gray-600'
                        }`}>
                          {student.latestStatus}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        {student.scholarship?.hasScholarship ? (
                          <Stack gap={0}>
                            <Inline gap={1} className="text-green-600">
                              <DollarSign size={14} strokeWidth={1.5} />
                              <Text variant="value" className="text-green-600">{(student.scholarship.amount / 1000).toFixed(0)}k</Text>
                            </Inline>
                            {student.scholarship.institution && (
                              <Small muted className="mt-0.5">{student.scholarship.institution}</Small>
                            )}
                          </Stack>
                        ) : (
                          <Caption>-</Caption>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Stack>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </Stack>
        )}
        </Stack>
      </Card>
    </Stack>
  );
}
