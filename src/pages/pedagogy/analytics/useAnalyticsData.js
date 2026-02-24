import { useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import { useURLState, useURLFilter, useURLPage } from '../../../hooks';

// All filter keys with their default value
const FILTER_DEFAULTS = {
  year: 'all', section: 'all', program: 'all', status: 'all',
  gender: 'all', city: 'all', certified: 'all', scholarship: 'all',
  repeating: 'all', failure: 'all',
};

export default function useAnalyticsData() {
  const { academicRecords, students, fetchAcademicRecords, fetchStudents } = useApiStore();
  const [, setSearchParams] = useSearchParams();

  // URL-synced filter state
  const [selectedYear, setSelectedYear] = useURLFilter('year', 'all');
  const [selectedSection, setSelectedSection] = useURLFilter('section', 'all');
  const [selectedProgram, setSelectedProgram] = useURLFilter('program', 'all');
  const [selectedStatus, setSelectedStatus] = useURLFilter('status', 'all');
  const [selectedGender, setSelectedGender] = useURLFilter('gender', 'all');
  const [selectedCity, setSelectedCity] = useURLFilter('city', 'all');
  const [selectedCertified, setSelectedCertified] = useURLFilter('certified', 'all');
  const [selectedScholarship, setSelectedScholarship] = useURLFilter('scholarship', 'all');
  const [selectedRepeating, setSelectedRepeating] = useURLFilter('repeating', 'all');
  const [selectedFailure, setSelectedFailure] = useURLFilter('failure', 'all');
  const [currentPage, setCurrentPage] = useURLPage();
  const studentsPerPage = 20;
  const [chartMetric, setChartMetric] = useURLState('metric', 'total');

  // Map filter type to its current value (for toggle logic)
  const currentValues = {
    status: selectedStatus, gender: selectedGender, program: selectedProgram,
    section: selectedSection, city: selectedCity, certified: selectedCertified,
    scholarship: selectedScholarship, repeating: selectedRepeating, failure: selectedFailure,
  };

  useEffect(() => {
    fetchAcademicRecords();
    fetchStudents();
  }, []);

  // Quick filter — uses a single setSearchParams call to apply filter + reset page atomically
  const applyQuickFilter = useCallback((filterType, value) => {
    const current = currentValues[filterType];
    const newValue = current === value ? 'all' : value;

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      // Toggle filter
      if (newValue === 'all') {
        next.delete(filterType);
      } else {
        next.set(filterType, newValue);
      }
      // Reset page
      next.delete('page');
      return next;
    }, { replace: true });
  }, [setSearchParams, currentValues]);

  // Atomic filter setter — sets one filter key + resets page in a single URL update
  const setFilterValue = useCallback((key, value, defaultVal = 'all') => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === defaultVal || value === '') {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      next.delete('page');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // Clear all — single setSearchParams call removes all filter keys at once
  const clearAllFilters = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const key of Object.keys(FILTER_DEFAULTS)) {
        next.delete(key);
      }
      next.delete('page');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // Export utility
  const exportToCSV = (data, filename) => {
    const csv = data.map(row => Object.values(row).join(';')).join('\n');
    const headers = Object.keys(data[0]).join(';');
    const csvContent = '\uFEFF' + headers + '\n' + csv;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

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
    const byProgram = academicRecords.reduce((acc, r) => {
      const prog = r.program || 'Unknown';
      acc[prog] = (acc[prog] || 0) + 1;
      return acc;
    }, {});

    const byCity = academicRecords.reduce((acc, r) => {
      const city = r.city || 'Unknown';
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {});

    const bySection = academicRecords.reduce((acc, r) => {
      const sec = r.section || 'Unknown';
      acc[sec] = (acc[sec] || 0) + 1;
      return acc;
    }, {});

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

    const uniqueStudents = new Set(filteredRecords.map(r => r.matricule)).size;

    const byProgram = filteredRecords.reduce((acc, r) => {
      const prog = r.program || 'Unknown';
      acc[prog] = (acc[prog] || 0) + 1;
      return acc;
    }, {});

    const byCity = filteredRecords.reduce((acc, r) => {
      const city = r.city || 'Unknown';
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {});

    const bySection = filteredRecords.reduce((acc, r) => {
      const sec = r.section || 'Unknown';
      acc[sec] = (acc[sec] || 0) + 1;
      return acc;
    }, {});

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

    const completedStudents = byStatus.graduated + byStatus.dismissed;
    const successRate = completedStudents > 0 ? Math.round((byStatus.graduated / completedStudents) * 100) : 0;

    const totalEnrolled = byStatus.active + byStatus.dismissed + byStatus.inactive;
    const retentionRate = totalEnrolled > 0 ? Math.round((byStatus.active / totalEnrolled) * 100) : 0;

    const ages = [];
    uniqueStudentMatriculesFiltered.forEach(matricule => {
      const student = studentsMap.get(matricule);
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

    const minAge = ages.length > 0 ? Math.min(...ages) : 0;
    const maxAge = ages.length > 0 ? Math.max(...ages) : 0;
    const avgAge = ages.length > 0 ? Math.round(ages.reduce((a, b) => a + b, 0) / ages.length) : 0;

    const repeatingCount = filteredRecords.filter(r => {
      const pedaStatus = r.pedagogicalStatus || '';
      return pedaStatus.toLowerCase().includes('redoublement') || pedaStatus.toLowerCase().includes('redoublant');
    }).length;

    const failureCount = filteredRecords.filter(r => {
      const decision = r.decision || '';
      return decision.toLowerCase().includes('echec') ||
             decision.toLowerCase().includes('echec') ||
             decision.toLowerCase().includes('defavorable') ||
             decision.toLowerCase().includes('defavorable');
    }).length;

    const certifiedCount = filteredRecords.filter(r => {
      const decision = r.decision || '';
      return decision.toLowerCase().includes('favorable') ||
             decision.toLowerCase().includes('certifie') ||
             decision.toLowerCase().includes('certifie');
    }).length;

    const byPedagogicalStatus = filteredRecords.reduce((acc, r) => {
      const status = r.pedagogicalStatus || 'Non specifie';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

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
      tuitionStudentCount: tuitionStudents.length,
      totalTuitionExpected,
      totalTuitionPaid,
      totalTuitionOutstanding: totalTuitionExpected - totalTuitionPaid,
      tuitionCollectionRate,
      tuitionByStatus
    };
  }, [filteredRecords, students]);

  // Evolution data by academic year
  const evolutionData = useMemo(() => {
    const studentsMap = new Map(students.map(s => [s.matricule, s]));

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

      const student = studentsMap.get(record.matricule);
      if (student) {
        if (student.gender === 'M') acc[year].maleStudents.add(record.matricule);
        if (student.gender === 'F') acc[year].femaleStudents.add(record.matricule);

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

    const yearlyData = Object.values(byYear)
      .sort((a, b) => a.year.localeCompare(b.year))
      .map((data, index, array) => {
        const uniqueByStatus = { active: 0, graduated: 0, dismissed: 0, inactive: 0, suspended: 0 };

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

        let growthRate = 0;
        if (index > 0) {
          const prevTotal = array[index - 1].uniqueStudents.size;
          if (prevTotal > 0) {
            growthRate = Math.round(((totalStudents - prevTotal) / prevTotal) * 100);
          }
        }

        let cumulative = totalStudents;
        if (index > 0) {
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

  // Filtered students list with latest info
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
      .filter(s => s)
      .filter(s => {
        if (selectedGender !== 'all') {
          if (selectedGender === 'M' && s.gender !== 'M') return false;
          if (selectedGender === 'F' && s.gender !== 'F') return false;
          if (selectedGender === 'Unknown' && s.gender) return false;
        }
        if (selectedCity !== 'all' && s.latestCity !== selectedCity) {
          return false;
        }
        return true;
      })
      .sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`));
  }, [filteredRecords, students, selectedGender, selectedCity]);

  // Export functions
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

  return {
    // Data
    academicRecords,
    stats,
    distributionStats,
    evolutionData,
    filteredStudentsList,
    // Filter state
    selectedYear, setSelectedYear,
    selectedSection, setSelectedSection,
    selectedProgram, setSelectedProgram,
    selectedStatus, setSelectedStatus,
    selectedGender, setSelectedGender,
    selectedCity, setSelectedCity,
    selectedCertified, setSelectedCertified,
    selectedScholarship, setSelectedScholarship,
    selectedRepeating, setSelectedRepeating,
    selectedFailure, setSelectedFailure,
    // Filter options
    years, sections, programs,
    // Pagination
    currentPage, setCurrentPage,
    studentsPerPage,
    // Chart metric
    chartMetric, setChartMetric,
    // Actions
    setFilterValue,
    applyQuickFilter,
    clearAllFilters,
    exportEvolutionData,
    exportStudentsList,
  };
}
