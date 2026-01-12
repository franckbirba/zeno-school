import React, { useEffect, useState, useMemo } from 'react';
import { BarChart3, Users, GraduationCap, UserMinus, TrendingDown, TrendingUp, MapPin, BookOpen, User, Calendar, RotateCcw, LineChart, XCircle, ChevronDown, ChevronUp, Download, Award, DollarSign } from 'lucide-react';
import { useApiStore } from '../store/apiStore';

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
      'Année': d.year,
      'Total': d.totalStudents,
      'Croissance': d.growthRate + '%',
      'Actifs': d.active,
      'Diplômés': d.graduated,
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
      'Prénom': s.firstName,
      'Genre': s.gender || '-',
      'Programme': s.latestProgram || '-',
      'Section': s.latestSection || '-',
      'Année': s.latestAcademicYear || '-',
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
                           decision.toLowerCase().includes('certifié') ||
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
        const isFailure = decision.toLowerCase().includes('échec') ||
                         decision.toLowerCase().includes('echec') ||
                         decision.toLowerCase().includes('défavorable') ||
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

    // Count failures (échecs) - those with "Échec" or "défavorable" in decision CC
    const failureCount = filteredRecords.filter(r => {
      const decision = r.decision || '';
      return decision.toLowerCase().includes('échec') ||
             decision.toLowerCase().includes('echec') ||
             decision.toLowerCase().includes('défavorable') ||
             decision.toLowerCase().includes('defavorable');
    }).length;

    // Count certified (certifiés) - Coding Academy students with "favorable" or "Certifié" in decision CC
    const certifiedCount = filteredRecords.filter(r => {
      const decision = r.decision || '';
      return decision.toLowerCase().includes('favorable') ||
             decision.toLowerCase().includes('certifié') ||
             decision.toLowerCase().includes('certifie');
    }).length;

    // Count by pedagogical status
    const byPedagogicalStatus = filteredRecords.reduce((acc, r) => {
      const status = r.pedagogicalStatus || 'Non spécifié';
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

        const institution = student.scholarship.institution || 'Non spécifié';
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
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <BarChart3 size={32} className="text-indigo-600" />
          Tableau de Bord Pédagogique
        </h1>
        <p className="text-gray-600 mt-2">
          Analyse des données académiques - {academicRecords.length} enregistrements totaux
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-900">Filtres</h2>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {showAdvancedFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showAdvancedFilters ? 'Masquer' : 'Afficher'} filtres avancés
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Year Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Année académique
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">Toutes</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Section Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Section
            </label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">Toutes</option>
              {sections.map(section => (
                <option key={section} value={section}>{section}</option>
              ))}
            </select>
          </div>

          {/* Program Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Programme
            </label>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">Tous</option>
              {programs.map(program => (
                <option key={program} value={program}>{program}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Statut
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">Tous</option>
              <option value="active">Inscrit</option>
              <option value="graduated">Diplômé</option>
              <option value="dismissed">Abandon / Exclu</option>
              <option value="inactive">Sortie / Mobilité</option>
              <option value="suspended">Suspendu</option>
            </select>
          </div>
        </div>

        {/* Clear Filters Button */}
        <div className="flex justify-end mt-3">
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all"
            title="Réinitialiser tous les filtres"
          >
            <RotateCcw size={16} />
            Réinitialiser les filtres
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <>
          {/* Stats Cards - Compact 2-Row Layout */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            {/* Row 1: Status filters */}
            <button
              onClick={() => { setSelectedStatus('all'); setSelectedGender('all'); setCurrentPage(1); }}
              className={`bg-white rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedStatus === 'all' && selectedGender === 'all' ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-gray-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <Users className="text-indigo-600" size={16} />
                <span className="text-xs text-gray-600">Total</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-xs text-gray-500">{stats.uniqueStudents} uniques</div>
            </button>

            <button
              onClick={() => applyQuickFilter('status', 'active')}
              className={`bg-white rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedStatus === 'active' ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-gray-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <Users className="text-emerald-600" size={16} />
                <span className="text-xs text-gray-600">Inscrits</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.byStatus.active}</div>
              <div className="text-xs text-gray-500">
                {stats.total > 0 ? Math.round((stats.byStatus.active / stats.total) * 100) : 0}%
              </div>
            </button>

            <button
              onClick={() => applyQuickFilter('status', 'graduated')}
              className={`bg-white rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedStatus === 'graduated' ? 'border-violet-500 ring-2 ring-violet-200' : 'border-gray-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <GraduationCap className="text-violet-600" size={16} />
                <span className="text-xs text-gray-600">Diplômés</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.byStatus.graduated}</div>
              <div className="text-xs text-gray-500">
                {stats.total > 0 ? Math.round((stats.byStatus.graduated / stats.total) * 100) : 0}%
              </div>
            </button>

            <button
              onClick={() => applyQuickFilter('status', 'dismissed')}
              className={`bg-white rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedStatus === 'dismissed' ? 'border-red-500 ring-2 ring-red-200' : 'border-gray-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <UserMinus className="text-red-600" size={16} />
                <span className="text-xs text-gray-600">Abandons</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.byStatus.dismissed}</div>
              <div className="text-xs text-gray-500">
                {stats.total > 0 ? Math.round((stats.byStatus.dismissed / stats.total) * 100) : 0}%
              </div>
            </button>

            <button
              onClick={() => applyQuickFilter('status', 'inactive')}
              className={`bg-white rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedStatus === 'inactive' ? 'border-amber-500 ring-2 ring-amber-200' : 'border-gray-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <TrendingDown className="text-amber-600" size={16} />
                <span className="text-xs text-gray-600">Sorties</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.byStatus.inactive}</div>
              <div className="text-xs text-gray-500">
                {stats.total > 0 ? Math.round((stats.byStatus.inactive / stats.total) * 100) : 0}%
              </div>
            </button>

            <button
              onClick={() => applyQuickFilter('certified', 'true')}
              className={`bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedCertified === 'true' ? 'border-cyan-500 ring-2 ring-cyan-200' : 'border-cyan-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <Award className="text-cyan-600" size={16} />
                <span className="text-xs text-gray-600">Certifiés</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.certifiedCount}</div>
              <div className="text-xs text-gray-500">
                {stats.total > 0 && `${Math.round((stats.certifiedCount / stats.total) * 100)}%`}
              </div>
            </button>

            {/* Row 2: Performance metrics (non-clickable) */}
            <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-lg border border-emerald-200 p-3 opacity-90" title="Métrique informative">
              <div className="flex items-center gap-1.5 mb-0.5">
                <TrendingUp className="text-emerald-600" size={14} />
                <span className="text-xs text-gray-600">Réussite</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.successRate}%</div>
              <div className="text-xs text-gray-500">{stats.byStatus.graduated} diplômés</div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-3 opacity-90" title="Métrique informative">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Users className="text-blue-600" size={14} />
                <span className="text-xs text-gray-600">Rétention</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.retentionRate}%</div>
              <div className="text-xs text-gray-500">{stats.byStatus.active} actifs</div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg border border-purple-200 p-3 opacity-90" title="Métrique informative">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Calendar className="text-purple-600" size={14} />
                <span className="text-xs text-gray-600">Âge moyen</span>
              </div>
              <div className="text-xl font-bold text-purple-600">{stats.avgAge} ans</div>
              <div className="text-xs text-gray-500">{stats.minAge} - {stats.maxAge} ans</div>
            </div>

            <button
              onClick={() => applyQuickFilter('repeating', 'true')}
              className={`bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedRepeating === 'true' ? 'border-amber-500 ring-2 ring-amber-200' : 'border-amber-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <RotateCcw className="text-amber-600" size={14} />
                <span className="text-xs text-gray-600">Redoublants</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.repeatingCount}</div>
              <div className="text-xs text-gray-500">
                {stats.total > 0 && `${Math.round((stats.repeatingCount / stats.total) * 100)}%`}
              </div>
            </button>

            <button
              onClick={() => applyQuickFilter('failure', 'true')}
              className={`bg-gradient-to-br from-red-50 to-rose-50 rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedFailure === 'true' ? 'border-red-500 ring-2 ring-red-200' : 'border-red-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <XCircle className="text-red-600" size={14} />
                <span className="text-xs text-gray-600">Échecs</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.failureCount}</div>
              <div className="text-xs text-gray-500">
                {stats.total > 0 && `${Math.round((stats.failureCount / stats.total) * 100)}%`}
              </div>
            </button>

            <button
              onClick={() => applyQuickFilter('scholarship', 'true')}
              className={`bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-2 p-3 text-left transition-all hover:shadow-md cursor-pointer ${
                selectedScholarship === 'true' ? 'border-green-500 ring-2 ring-green-200' : 'border-green-200'
              }`}
              title="Cliquer pour filtrer"
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <DollarSign className="text-green-600" size={14} />
                <span className="text-xs text-gray-600">Boursiers</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{stats.scholarshipCount}</div>
              <div className="text-xs text-gray-500">
                {stats.uniqueStudents > 0 && `${Math.round((stats.scholarshipCount / stats.uniqueStudents) * 100)}%`}
              </div>
            </button>
          </div>

          {/* Distribution Charts - Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* By Program */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="text-indigo-600" size={18} />
                <h3 className="font-semibold text-sm text-gray-900">Par Programme</h3>
              </div>
              <div className="space-y-2">
                {Object.keys(distributionStats.byProgram)
                  .sort((a, b) => (distributionStats.byProgram[b] || 0) - (distributionStats.byProgram[a] || 0))
                  .map((program) => {
                    const filteredCount = stats.byProgram[program] || 0;
                    const totalCount = distributionStats.byProgram[program] || 0;
                    return (
                      <button
                        key={program}
                        onClick={() => applyQuickFilter('program', program)}
                        className={`flex items-center justify-between w-full p-1.5 rounded-lg transition-all hover:bg-gray-50 ${
                          selectedProgram === program ? 'bg-indigo-50 ring-2 ring-indigo-200' : ''
                        }`}
                      >
                        <span className="text-xs text-gray-600 flex-1 text-left">{program}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-indigo-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-gray-900 w-10 text-right">{filteredCount}</span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* By City */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="text-emerald-600" size={18} />
                <h3 className="font-semibold text-sm text-gray-900">Par Ville</h3>
              </div>
              <div className="space-y-2">
                {Object.keys(distributionStats.byCity)
                  .sort((a, b) => (distributionStats.byCity[b] || 0) - (distributionStats.byCity[a] || 0))
                  .map((city) => {
                    const filteredCount = stats.byCity[city] || 0;
                    const totalCount = distributionStats.byCity[city] || 0;
                    return (
                      <button
                        key={city}
                        onClick={() => applyQuickFilter('city', city)}
                        className={`flex items-center justify-between w-full p-1.5 rounded-lg transition-all hover:bg-gray-50 ${
                          selectedCity === city ? 'bg-emerald-50 ring-2 ring-emerald-200' : ''
                        }`}
                      >
                        <span className="text-xs text-gray-600 flex-1 text-left">{city}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-emerald-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-gray-900 w-10 text-right">{filteredCount}</span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* By Section */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="text-violet-600" size={18} />
                <h3 className="font-semibold text-sm text-gray-900">Par Section</h3>
              </div>
              <div className="space-y-2">
                {Object.keys(distributionStats.bySection)
                  .sort((a, b) => a.localeCompare(b))
                  .map((section) => {
                    const filteredCount = stats.bySection[section] || 0;
                    const totalCount = distributionStats.bySection[section] || 0;
                    return (
                      <button
                        key={section}
                        onClick={() => applyQuickFilter('section', section)}
                        className={`flex items-center justify-between w-full p-1.5 rounded-lg transition-all hover:bg-gray-50 ${
                          selectedSection === section ? 'bg-violet-50 ring-2 ring-violet-200' : ''
                        }`}
                      >
                        <span className="text-xs text-gray-600 flex-1 text-left">{section}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-violet-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-gray-900 w-10 text-right">{filteredCount}</span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* By Gender */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <User className="text-pink-600" size={18} />
                <h3 className="font-semibold text-sm text-gray-900">Par Genre</h3>
              </div>
              <div className="space-y-2">
                {(() => {
                  const totalGenderCount = Object.values(distributionStats.byGender).reduce((sum, count) => sum + count, 0);
                  const filteredTotalGenderCount = Object.values(stats.byGender).reduce((sum, count) => sum + count, 0);
                  return [
                    { label: 'Hommes', key: 'M', color: 'bg-blue-500' },
                    { label: 'Femmes', key: 'F', color: 'bg-pink-500' },
                    { label: 'Autre', key: 'Other', color: 'bg-purple-500' },
                    { label: 'Non spécifié', key: 'Unknown', color: 'bg-gray-400' }
                  ]
                    .filter(({ key }) => distributionStats.byGender[key] > 0)
                    .map(({ label, key, color }) => {
                      const filteredCount = stats.byGender[key] || 0;
                      const totalCount = distributionStats.byGender[key] || 0;
                      return (
                        <button
                          key={key}
                          onClick={() => applyQuickFilter('gender', key)}
                          className={`flex items-center justify-between w-full p-1.5 rounded-lg transition-all hover:bg-gray-50 ${
                            selectedGender === key ? 'bg-indigo-50 ring-2 ring-indigo-200' : ''
                          }`}
                        >
                          <span className="text-xs text-gray-600 flex-1 text-left">{label}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-100 rounded-full h-1.5">
                              <div
                                className={`${color} h-1.5 rounded-full`}
                                style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-gray-900 w-10 text-right">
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
                    <div className="pt-2 mt-2 border-t border-gray-100 text-xs text-gray-500">
                      {filteredFemaleCount > 0 && `${Math.round((filteredFemaleCount / filteredTotalGenderCount) * 100)}% de femmes`}
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Scholarship Distribution */}
          {stats.scholarshipCount > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="text-green-600" size={18} />
                  <h3 className="font-semibold text-sm text-gray-900">Bourses par Institution</h3>
                </div>
                <button
                  onClick={() => setShowScholarshipDetails(!showScholarshipDetails)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                  title={showScholarshipDetails ? 'Masquer' : 'Afficher'}
                >
                  {showScholarshipDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
              {showScholarshipDetails && (
                <div className="space-y-2">
                {Object.entries(stats.byInstitution)
                  .sort((a, b) => b[1].count - a[1].count)
                  .map(([institution, data]) => (
                    <div
                      key={institution}
                      className="flex items-center justify-between p-1.5 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="text-xs text-gray-900 font-medium">{institution}</div>
                        <div className="text-xs text-gray-500">
                          {data.count} boursier{data.count > 1 ? 's' : ''} • {(data.totalAmount / 1000000).toFixed(1)}M FCFA
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-green-600">
                        {Math.round(data.totalAmount / data.count / 1000)}k
                      </div>
                    </div>
                  ))}
                <div className="pt-2 mt-2 border-t border-gray-100">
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
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <LineChart className="text-indigo-600" size={24} />
            <h2 className="font-semibold text-gray-900">Évolution par Année Académique</h2>
          </div>

          {/* Metric Selector */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Métrique:</label>
            <select
              value={chartMetric}
              onChange={(e) => setChartMetric(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="total">Total Étudiants</option>
              <option value="active">Inscrits (Actifs)</option>
              <option value="graduated">Diplômés</option>
              <option value="dismissed">Abandons</option>
              <option value="female">Femmes</option>
              <option value="male">Hommes</option>
              <option value="scholarships">Total Bourses (FCFA)</option>
            </select>
          </div>
        </div>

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
                  total: 'bg-indigo-500 hover:bg-indigo-600',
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
                  graduated: 'Diplômés',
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
                    <div className="absolute left-20 right-0 top-0 bottom-12 border-l border-b border-gray-200">
                      {/* Horizontal grid lines */}
                      <div className="absolute inset-0">
                        {[0, 25, 50, 75, 100].map(percent => (
                          <div
                            key={percent}
                            className="absolute w-full border-t border-gray-100"
                            style={{ bottom: `${percent}%` }}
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
                                className={`w-full ${barColor} transition-all cursor-pointer rounded-t-lg shadow-md`}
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
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowEvolutionTable(!showEvolutionTable)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {showEvolutionTable ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                {showEvolutionTable ? 'Masquer' : 'Afficher'} les données
              </button>
              <button
                onClick={exportEvolutionData}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Download size={16} />
                Exporter CSV
              </button>
            </div>

            {/* Data table */}
            {showEvolutionTable && (
              <div className="overflow-x-auto mt-4">
                <table className="w-full text-sm">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="text-left py-2 px-4 font-medium text-gray-700">Année</th>
                    <th className="text-right py-2 px-4 font-medium text-gray-700">Total</th>
                    <th className="text-right py-2 px-4 font-medium text-gray-700">Croissance</th>
                    <th className="text-right py-2 px-4 font-medium text-gray-700">Actifs</th>
                    <th className="text-right py-2 px-4 font-medium text-gray-700">Diplômés</th>
                    <th className="text-right py-2 px-4 font-medium text-gray-700">Abandons</th>
                    <th className="text-right py-2 px-4 font-medium text-gray-700">Femmes</th>
                    <th className="text-right py-2 px-4 font-medium text-gray-700">Hommes</th>
                    <th className="text-right py-2 px-4 font-medium text-gray-700">Bourses (M)</th>
                  </tr>
                </thead>
                <tbody>
                  {evolutionData.map((d) => (
                    <tr key={d.year} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2 px-4 font-medium text-gray-900">{d.year}</td>
                      <td className="py-2 px-4 text-right font-semibold text-gray-900">{d.totalStudents}</td>
                      <td className="py-2 px-4 text-right">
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
                      <td className="py-2 px-4 text-right text-emerald-600 font-medium">{d.active}</td>
                      <td className="py-2 px-4 text-right text-violet-600 font-medium">{d.graduated}</td>
                      <td className="py-2 px-4 text-right text-red-600 font-medium">{d.dismissed}</td>
                      <td className="py-2 px-4 text-right text-pink-600 font-medium">{d.female}</td>
                      <td className="py-2 px-4 text-right text-blue-600 font-medium">{d.male}</td>
                      <td className="py-2 px-4 text-right text-green-600 font-medium">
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
            Aucune donnée d'évolution disponible
          </div>
        )}
      </div>

      {/* Students List */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-gray-900">
            Liste des Étudiants ({filteredStudentsList.length})
          </h2>
          <div className="flex items-center gap-4">
            <button
              onClick={exportStudentsList}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Download size={16} />
              Exporter CSV
            </button>
            <div className="text-sm text-gray-500">
              Page {currentPage} / {totalPages || 1}
            </div>
          </div>
        </div>

        {currentStudents.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            Aucun étudiant ne correspond aux filtres sélectionnés
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Matricule</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Prénom</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Genre</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Programme</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Section</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Année</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Statut</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Bourse</th>
                  </tr>
                </thead>
                <tbody>
                  {currentStudents.map((student) => (
                    <tr key={student.matricule} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-600 font-mono">{student.matricule?.split('@')[0]}</td>
                      <td className="py-3 px-4 text-sm font-semibold text-gray-900">{student.lastName}</td>
                      <td className="py-3 px-4 text-sm text-gray-900">{student.firstName}</td>
                      <td className="py-3 px-4 text-sm">
                        {student.gender === 'M' ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">M</span>
                        ) : student.gender === 'F' ? (
                          <span className="px-2 py-1 rounded-full text-xs bg-pink-100 text-pink-700">F</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{student.latestProgram}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{student.latestSection || '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{student.latestAcademicYear}</td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          student.latestStatus === 'active' ? 'bg-emerald-100 text-emerald-700' :
                          student.latestStatus === 'graduated' ? 'bg-violet-100 text-violet-700' :
                          student.latestStatus === 'dismissed' ? 'bg-red-100 text-red-700' :
                          student.latestStatus === 'inactive' ? 'bg-amber-100 text-amber-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {student.latestStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {student.scholarship?.hasScholarship ? (
                          <div>
                            <div className="flex items-center gap-1 text-green-600 font-medium">
                              <DollarSign size={14} />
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
              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Précédent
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
                        className={`w-10 h-10 text-sm font-medium rounded-lg ${
                          currentPage === pageNum
                            ? 'bg-indigo-600 text-white'
                            : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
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
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Suivant
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
