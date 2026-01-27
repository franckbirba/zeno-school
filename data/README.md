# Data Directory

This directory contains all data files used by the Epitech School Management Platform, including academic curricula, import data, and temporary processing files.

## Directory Structure

```
data/
├── curriculum/          # Academic curriculum and program definitions
├── imports/            # CSV and data files for import
├── temp/               # Temporary files (gitignored)
└── README.md          # This file
```

## Curriculum Data (`curriculum/`)

Academic program definitions in JSON format for Bachelor and Master programs.

### Files

#### `bachelor-curriculum.json`
Complete Bachelor program curriculum (B1-B5).

**Size:** ~4.3 MB

**Contents:**
- 5 years of Bachelor program
- Module definitions and schedules
- Learning objectives and competencies
- Evaluation criteria
- Session planning

**Structure:**
```json
{
  "program": "Bachelor",
  "years": [
    {
      "year": "B1",
      "modules": [...],
      "planning": [...]
    },
    // ... B2-B5
  ]
}
```

---

#### `master-curriculum.json`
Complete Master program curriculum (M1-M2).

**Size:** ~1.6 MB

**Contents:**
- 2 years of Master program
- Advanced module definitions
- Specialization tracks
- Research and project components

**Structure:**
```json
{
  "program": "Master",
  "years": [
    {
      "year": "M1",
      "modules": [...],
      "planning": [...]
    },
    // M2
  ]
}
```

---

#### `cursus-complete.json`
Unified curriculum containing both Bachelor and Master programs.

**Size:** ~3.0 MB

**Purpose:** Combined view of entire academic offering

**Usage:** Import into database, curriculum editor, planning tools

---

#### `cursus-bachelor-parsed.json` / `cursus-bachelor-detailed.json`
Intermediate processing files from curriculum parsing.

**Purpose:** Working files during curriculum transformation

---

#### `cursus-from-html.json`
Curriculum data extracted from HTML documents.

**Size:** ~135 KB

**Purpose:** Module definitions parsed from official HTML curriculum

---

#### `cursus-with-grading.json`
Curriculum with integrated grading templates.

**Size:** ~6.0 MB

**Contents:** Full curriculum + standardized grading rubrics

**Usage:** Grade management, evaluation criteria

---

#### `grading-templates.json`
Standardized grading templates for different module types.

**Size:** ~18 KB

**Contents:**
- Evaluation criteria definitions
- Grading scales (0-5, 0-20, A-F, etc.)
- Weighted grading formulas
- Module type mappings

**Example:**
```json
{
  "templates": [
    {
      "moduleType": "Technical Workshop",
      "criteria": [
        {
          "name": "Code Quality",
          "weight": 0.3,
          "scale": "0-20"
        },
        // ...
      ]
    }
  ]
}
```

---

## Import Data (`imports/`)

CSV files and structured data for bulk imports into the system.

### Files

#### `test-anglais-admission.csv`
English test results for admission candidates.

**Columns:**
- Candidate ID
- Test score
- Test date
- Level (A1, A2, B1, B2, C1, C2)
- Comments

**Usage:** Import into admissions system for candidate evaluation

**Format:** UTF-8 CSV with headers

---

#### `english_test_course.csv`
Moodle course import file for English testing.

**Purpose:** Bulk import of English test course structure into Moodle

**Source:** Originally in `moodle_import/`

---

#### `english_test_questions.gift`
GIFT format question bank for English tests.

**Purpose:** Question bank import for Moodle quizzes

**Format:** [GIFT (General Import Format Template)](https://docs.moodle.org/en/GIFT_format)

---

#### `README.md`
Import data documentation (originally from moodle_import).

---

## Temporary Files (`temp/`)

Working directory for temporary data files.

**Status:** Excluded from git (`.gitignore`)

**Usage:**
- Intermediate processing files
- Download cache
- Export staging
- Test data generation

**Cleanup:** Safe to delete contents; regenerated as needed

---

## Data File Conventions

### JSON Files

1. **Formatting:**
   - UTF-8 encoding
   - 2-space indentation
   - No trailing commas

2. **Validation:**
   - Must be valid JSON
   - Use schema validation where available

3. **Size Management:**
   - Large files (>1MB) should be compressed for transport
   - Consider splitting very large datasets

### CSV Files

1. **Formatting:**
   - UTF-8 encoding with BOM for Excel compatibility
   - Headers in first row
   - Comma delimiter (`,`)
   - Quoted text fields

2. **Best Practices:**
   - Include date in filename for versioned imports
   - Document column meanings
   - Validate data before import

### File Naming

- **Curriculum:** `cursus-{description}.json` or `{program}-curriculum.json`
- **Imports:** `{entity}-{purpose}-{date?}.csv`
- **Templates:** `{type}-templates.json`

---

## Usage Guidelines

### Working with Curriculum Data

**Loading curriculum:**
```javascript
import curriculum from '@/data/curriculum/bachelor-curriculum.json';

// Or dynamically
const loadCurriculum = async (program) => {
  const data = await import(`@/data/curriculum/${program}-curriculum.json`);
  return data.default;
};
```

**Processing curriculum:**
```bash
# Parse from source
node scripts/curriculum-processing/parse-ics-cursus.js input.ics

# Extract grading templates
node scripts/curriculum-processing/extract-grading-templates.js

# Split programs
node scripts/curriculum-processing/split-cursus-bachelor-master.js
```

### Importing Data

**CSV imports:**
```bash
# Validate first
python scripts/data-migration/import_validation_report.py

# Convert to JSON
python scripts/data-migration/convert_students.py data/imports/students.csv

# Import via API
curl -X POST http://localhost:3001/api/import/students \
  -H "Content-Type: application/json" \
  -d @converted-students.json
```

### Backup & Version Control

**Backup before processing:**
```bash
# Create dated backup
cp -r data data-backup-$(date +%Y%m%d-%H%M%S)

# Or use git
git add data/
git commit -m "feat: backup before curriculum update"
```

**Git LFS for large files:**
If files exceed 50MB, consider using Git LFS:
```bash
git lfs track "data/curriculum/*.json"
```

---

## Data Sources

### Curriculum Data
- **Source:** Epitech Africa academic program documents
- **Format:** ICS calendars, HTML documents, planning JSON
- **Processing:** See `scripts/curriculum-processing/`

### Import Data
- **Source:** Various systems (Odoo, Fillout, manual entry)
- **Validation:** Schema validation + business rules
- **Import Path:** CSV → Validation → JSON → Database

---

## Security Considerations

1. **No Sensitive Data:**
   - No personal student data in repository
   - No credentials or API keys
   - No confidential institutional data

2. **Sample Data Only:**
   - Use anonymized/sample data for development
   - Real data only in production database

3. **Access Control:**
   - Production data directories: restricted permissions
   - Development data: world-readable OK

---

## Related Documentation

- [Scripts README](../scripts/README.md) - Data processing scripts
- [Curriculum Import Guide](../docs/guides/CURRICULUM_IMPORT_GUIDE.md)
- [Development Guide](../docs/DEVELOPMENT.md)

---

## File Size Reference

| File | Size | Purpose |
|------|------|---------|
| bachelor-curriculum.json | 4.3 MB | B1-B5 curriculum |
| master-curriculum.json | 1.6 MB | M1-M2 curriculum |
| cursus-complete.json | 3.0 MB | Unified curriculum |
| cursus-with-grading.json | 6.0 MB | Curriculum + grading |
| grading-templates.json | 18 KB | Grading templates |
| cursus-from-html.json | 135 KB | HTML parsed data |

**Total curriculum data:** ~15 MB
