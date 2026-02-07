import React, { useEffect, useState, useMemo } from 'react';
import { BarChart3, Users, GraduationCap, UserMinus, TrendingDown, TrendingUp, MapPin, BookOpen, User, Calendar, RotateCcw, LineChart, XCircle, ChevronDown, ChevronUp, Download, Award, DollarSign } from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { StatCard } from '../components/ui';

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
      byInstitution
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
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
          <BarChart3 size={14} strokeWidth={1.5} className="text-primary-600" />
          Tableau de Bord Pedagogique
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Analyse des donnees academiques - {academicRecords.length} enregistrements totaux
        </p>
      </div>

      {/* Filters */}
      <div className="border border-gray-100 rounded-lg">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-medium text-gray-900">Filtres</h2>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            {showAdvancedFilters ? <ChevronUp size={14} strokeWidth={1.5} /> : <ChevronDown size={14} strokeWidth={1.5} />}
            {showAdvancedFilters ? 'Masquer' : 'Afficher'} filtres avances
          </button>
        </div>
        <div className="p-5">
          <div className="flex flex-wrap items-end gap-4">
            {/* Year Filter */}
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Annee academique
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 focus:ring-1 focus:ring-primary-500"
              >
                <option value="all">Toutes</option>
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            {/* Section Filter */}
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Section
              </label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 focus:ring-1 focus:ring-primary-500"
              >
                <option value="all">Toutes</option>
                {sections.map(section => (
                  <option key={section} value={section}>{section}</option>
                ))}
              </select>
            </div>

            {/* Program Filter */}
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Programme
              </label>
              <select
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 focus:ring-1 focus:ring-primary-500"
              >
                <option value="all">Tous</option>
                {programs.map(program => (
                  <option key={program} value={program}>{program}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">
                Statut
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 focus:ring-1 focus:ring-primary-500"
              >
                <option value="all">Tous</option>
                <option value="active">Inscrit</option>
                <option value="graduated">Diplome</option>
                <option value="dismissed">Abandon / Exclu</option>
                <option value="inactive">Sortie / Mobilite</option>
                <option value="suspended">Suspendu</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            <button
              onClick={clearAllFilters}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              title="Reinitialiser tous les filtres"
            >
              <RotateCcw size={14} strokeWidth={1.5} />
              Reinitialiser
            </button>
          </div>
        </div>
      </div>

      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <>
          {/* Stats Cards - Using StatCard component */}
          <div className="border border-gray-100 rounded-lg">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900">Statistiques rapides</h3>
            </div>
            <div className="p-5 grid grid-cols-2 md:grid-cols-6 gap-4">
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
              <div className="border border-gray-100 rounded-lg p-3" title="Metrique informative">
                <StatCard icon={TrendingUp} label="Reussite" value={`${stats.successRate}%`} subValue={`${stats.byStatus.graduated} diplomes`} color="green" />
              </div>

              <div className="border border-gray-100 rounded-lg p-3" title="Metrique informative">
                <StatCard icon={Users} label="Retention" value={`${stats.retentionRate}%`} subValue={`${stats.byStatus.active} actifs`} color="blue" />
              </div>

              <div className="border border-gray-100 rounded-lg p-3" title="Metrique informative">
                <StatCard icon={Calendar} label="Age moyen" value={`${stats.avgAge} ans`} subValue={`${stats.minAge} - ${stats.maxAge} ans`} color="purple" />
              </div>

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
            </div>
          </div>

          {/* Distribution Charts - Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* By Program */}
            <div className="border border-gray-100 rounded-lg">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <BookOpen className="text-primary-600" size={14} strokeWidth={1.5} />
                <h3 className="text-sm font-medium text-gray-900">Par Programme</h3>
              </div>
              <div className="p-4 space-y-2">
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
                        <span className="text-xs text-gray-600 flex-1 text-left">{program}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-primary-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-900 w-8 text-right">{filteredCount}</span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* By City */}
            <div className="border border-gray-100 rounded-lg">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <MapPin className="text-emerald-600" size={14} strokeWidth={1.5} />
                <h3 className="text-sm font-medium text-gray-900">Par Ville</h3>
              </div>
              <div className="p-4 space-y-2">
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
                        <span className="text-xs text-gray-600 flex-1 text-left">{city}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-emerald-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-900 w-8 text-right">{filteredCount}</span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* By Section */}
            <div className="border border-gray-100 rounded-lg">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <BarChart3 className="text-violet-600" size={14} strokeWidth={1.5} />
                <h3 className="text-sm font-medium text-gray-900">Par Section</h3>
              </div>
              <div className="p-4 space-y-2">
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
                        <span className="text-xs text-gray-600 flex-1 text-left">{section}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-violet-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-900 w-8 text-right">{filteredCount}</span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* By Gender */}
            <div className="border border-gray-100 rounded-lg">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
                <User className="text-pink-600" size={14} strokeWidth={1.5} />
                <h3 className="text-sm font-medium text-gray-900">Par Genre</h3>
              </div>
              <div className="p-4 space-y-2">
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
                          <span className="text-xs text-gray-600 flex-1 text-left">{label}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-100 rounded-full h-1.5">
                              <div
                                className={`${color} h-1.5 rounded-full`}
                                style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-gray-900 w-8 text-right">
                              {filteredCount}
                            </span>
                          </div>
                        </button>
                      );
                    });
                })()}
                {(() => {
                  const filteredTotalGenderCount = Object.values(stats.byGender).reduce((sum, count) => sum + count, 0);
                  const filteredFemaleCount = stats.byGender.F || 0;
                  return filteredTotalGenderCount > 0 && (
                    <div className="pt-3 mt-3 border-t border-gray-100 text-xs text-gray-500">
                      {filteredFemaleCount > 0 && `${Math.round((filteredFemaleCount / filteredTotalGenderCount) * 100)}% de femmes`}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Scholarship Distribution */}
          {stats.scholarshipCount > 0 && (
            <div className="border border-gray-100 rounded-lg">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="text-green-600" size={14} strokeWidth={1.5} />
                  <h3 className="text-sm font-medium text-gray-900">Bourses par Institution</h3>
                </div>
                <button
                  onClick={() => setShowScholarshipDetails(!showScholarshipDetails)}
                  className="text-sm text-primary-600 hover:text-primary-700"
                  title={showScholarshipDetails ? 'Masquer' : 'Afficher'}
                >
                  {showScholarshipDetails ? <ChevronUp size={14} strokeWidth={1.5} /> : <ChevronDown size={14} strokeWidth={1.5} />}
                </button>
              </div>
              {showScholarshipDetails && (
                <div className="p-4 space-y-2">
                {Object.entries(stats.byInstitution)
                  .sort((a, b) => b[1].count - a[1].count)
                  .map(([institution, data]) => (
                    <div
                      key={institution}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="text-xs text-gray-900 font-medium">{institution}</div>
                        <div className="text-xs text-gray-500">
                          {data.count} boursier{data.count > 1 ? 's' : ''} - {(data.totalAmount / 1000000).toFixed(1)}M FCFA
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-green-600">
                        {Math.round(data.totalAmount / data.count / 1000)}k
                      </div>
                    </div>
                  ))}
                <div className="pt-3 mt-3 border-t border-gray-100">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Total</span>
                    <span className="font-semibold text-gray-900">
                      {(stats.totalScholarshipAmount / 1000000).toFixed(1)}M FCFA
                    </span>
                  </div>
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-gray-600">Moyenne</span>
                    <span className="font-semibold text-gray-900">
                      {(stats.avgScholarshipAmount / 1000).toFixed(0)}k FCFA
                    </span>
                  </div>
                </div>
              </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Evolution Chart */}
      <div className="border border-gray-100 rounded-lg">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LineChart className="text-primary-600" size={14} strokeWidth={1.5} />
            <h2 className="text-sm font-medium text-gray-900">Evolution par Annee Academique</h2>
          </div>

          {/* Metric Selector */}
          <div className="flex items-center gap-3">
            <label className="text-xs text-gray-500">Metrique:</label>
            <select
              value={chartMetric}
              onChange={(e) => setChartMetric(e.target.value)}
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 focus:ring-1 focus:ring-primary-500"
            >
              <option value="total">Total Etudiants</option>
              <option value="active">Inscrits (Actifs)</option>
              <option value="graduated">Diplomes</option>
              <option value="dismissed">Abandons</option>
              <option value="female">Femmes</option>
              <option value="male">Hommes</option>
              <option value="scholarships">Total Bourses (FCFA)</option>
            </select>
          </div>
        </div>
        <div className="p-5">

        {evolutionData.length > 0 ? (
          <div className="space-y-6">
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
                    <div className="absolute left-0 top-0 bottom-12 w-16 flex flex-col justify-between text-xs text-gray-500">
                      <span>{chartMetric === 'scholarships' ? `${(yMax / 1000000).toFixed(0)}M` : yMax}</span>
                      <span>{chartMetric === 'scholarships' ? `${(yMax * 0.75 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.75)}</span>
                      <span>{chartMetric === 'scholarships' ? `${(yMax * 0.5 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.5)}</span>
                      <span>{chartMetric === 'scholarships' ? `${(yMax * 0.25 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.25)}</span>
                      <span>0</span>
                    </div>

                    {/* Chart area */}
                    <div className="absolute left-20 right-0 top-0 bottom-12">
                      {/* Horizontal grid lines */}
                      <div className="absolute inset-0">
                        {[0, 25, 50, 75, 100].map(percent => (
                          <div
                            key={percent}
                            className="absolute w-full bg-gray-200"
                            style={{ bottom: `${percent}%`, height: '1px' }}
                          />
                        ))}
                      </div>

                      {/* Bars */}
                      <div className="absolute inset-0 flex items-end justify-around gap-2 px-4">
                        {evolutionData.map((d, i) => {
                          const value = values[i];
                          const barHeight = (value / yMax) * 100;
                          const barWidth = `${Math.max(40 / evolutionData.length, 2)}%`;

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
                              className="relative h-full flex flex-col justify-end items-center"
                              style={{ width: barWidth }}
                            >
                              {/* Growth label - positioned to the left at mid-height */}
                              {metricGrowthRate !== 0 && i > 0 && (
                                <div
                                  className="absolute -left-8 text-xs font-semibold whitespace-nowrap"
                                  style={{
                                    bottom: `${barHeight / 2}%`,
                                    transform: 'translateY(50%)',
                                    color: metricGrowthRate > 0 ? '#10b981' : '#ef4444'
                                  }}
                                >
                                  {metricGrowthRate > 0 ? '+' : ''}{metricGrowthRate}%
                                </div>
                              )}

                              {/* Value label on top of bar */}
                              <div
                                className="absolute text-xs font-semibold text-gray-700"
                                style={{
                                  bottom: `calc(${barHeight}% + 4px)`
                                }}
                              >
                                {chartMetric === 'scholarships'
                                  ? `${(value / 1000000).toFixed(1)}M`
                                  : value
                                }
                              </div>

                              {/* Bar */}
                              <div
                                className={`w-full ${barColor} transition-all cursor-pointer rounded-t-lg`}
                                style={{ height: `${barHeight}%`, minHeight: value > 0 ? '2px' : '0' }}
                                title={`${d.year}: ${chartMetric === 'scholarships' ? `${(value / 1000000).toFixed(2)}M FCFA` : value} ${metricLabel.toLowerCase()}`}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* X-axis labels */}
                    <div className="absolute left-20 right-0 bottom-0 h-12 flex justify-around items-start pt-2">
                      {evolutionData.map((d) => (
                        <div key={d.year} className="text-xs text-gray-600 text-center" style={{ width: `${Math.max(40 / evolutionData.length, 2)}%` }}>
                          {d.year}
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Toggle and Export buttons */}
            <div className="flex items-center justify-between pt-6">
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
            </div>

            {/* Data table */}
            {showEvolutionTable && (
              <div className="overflow-x-auto mt-4">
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
                      <td className="py-3 px-4 font-medium text-gray-900">{d.year}</td>
                      <td className="py-3 px-4 text-right font-semibold text-gray-900">{d.totalStudents}</td>
                      <td className="py-3 px-4 text-right">
                        {d.growthRate !== 0 ? (
                          <span className={`font-medium ${
                            d.growthRate > 0 ? 'text-emerald-600' : 'text-red-600'
                          }`}>
                            {d.growthRate > 0 ? '+' : ''}{d.growthRate}%
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-600 font-medium">{d.active}</td>
                      <td className="py-3 px-4 text-right text-violet-600 font-medium">{d.graduated}</td>
                      <td className="py-3 px-4 text-right text-red-600 font-medium">{d.dismissed}</td>
                      <td className="py-3 px-4 text-right text-pink-600 font-medium">{d.female}</td>
                      <td className="py-3 px-4 text-right text-blue-600 font-medium">{d.male}</td>
                      <td className="py-3 px-4 text-right text-green-600 font-medium">
                        {(d.totalScholarshipAmount / 1000000).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">
            Aucune donnee d'evolution disponible
          </div>
        )}
        </div>
      </div>

      {/* Students List */}
      <div className="border border-gray-100 rounded-lg">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-medium text-gray-900">
            Liste des Etudiants ({filteredStudentsList.length})
          </h2>
          <div className="flex items-center gap-4">
            <button
              onClick={exportStudentsList}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              <Download size={14} strokeWidth={1.5} />
              Exporter CSV
            </button>
            <div className="text-xs text-gray-500">
              Page {currentPage} / {totalPages || 1}
            </div>
          </div>
        </div>
        <div className="p-5">

        {currentStudents.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            Aucun etudiant ne correspond aux filtres selectionnes
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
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
                      <td className="py-3 px-4 text-sm text-gray-600 font-mono">{student.matricule?.split('@')[0]}</td>
                      <td className="py-3 px-4 text-sm font-semibold text-gray-900">{student.lastName}</td>
                      <td className="py-3 px-4 text-sm text-gray-900">{student.firstName}</td>
                      <td className="py-3 px-4 text-sm">
                        {student.gender === 'M' ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-blue-500/10 text-blue-600">M</span>
                        ) : student.gender === 'F' ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-pink-500/10 text-pink-600">F</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{student.latestProgram}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{student.latestSection || '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{student.latestAcademicYear}</td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          student.latestStatus === 'active' ? 'bg-emerald-500/10 text-emerald-600' :
                          student.latestStatus === 'graduated' ? 'bg-violet-500/10 text-violet-600' :
                          student.latestStatus === 'dismissed' ? 'bg-red-500/10 text-red-600' :
                          student.latestStatus === 'inactive' ? 'bg-amber-500/10 text-amber-600' :
                          'bg-gray-500/10 text-gray-600'
                        }`}>
                          {student.latestStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {student.scholarship?.hasScholarship ? (
                          <div>
                            <div className="flex items-center gap-1 text-green-600 font-medium">
                              <DollarSign size={14} strokeWidth={1.5} />
                              <span>{(student.scholarship.amount / 1000).toFixed(0)}k</span>
                            </div>
                            {student.scholarship.institution && (
                              <div className="text-xs text-gray-500 mt-0.5">{student.scholarship.institution}</div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-100">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="text-sm text-primary-600 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Precedent
                </button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 text-sm font-medium rounded-lg ${
                          currentPage === pageNum
                            ? 'bg-primary-600 text-white'
                            : 'text-gray-600 hover:text-primary-600'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="text-sm text-primary-600 hover:text-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Suivant
                </button>
              </div>
            )}
          </>
        )}
        </div>
      </div>
    </div>
  );
}
