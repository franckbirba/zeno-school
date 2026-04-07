# Scripts Directory

This directory contains automation scripts for development, data processing, and deployment tasks.

## Directory Structure

```
scripts/
├── curriculum-processing/  # Scripts for parsing and processing academic curricula
├── data-migration/         # Database migration and import scripts
├── deployment/             # Deployment automation scripts
└── README.md              # This file
```

## Curriculum Processing Scripts

Located in `curriculum-processing/`

These scripts parse and transform academic curriculum data from various formats.

### Available Scripts

#### `extract-grading-templates.js`
Extracts grading templates from curriculum data.

```bash
node scripts/curriculum-processing/extract-grading-templates.js
```

**Purpose:** Parses curriculum JSON to extract standardized grading templates for different module types.

**Output:** `data/curriculum/grading-templates.json`

---

#### `integrate-grading-templates.js`
Integrates grading templates back into curriculum data.

```bash
node scripts/curriculum-processing/integrate-grading-templates.js
```

**Purpose:** Merges extracted grading templates with curriculum modules.

**Input:**
- `data/curriculum/cursus-complete.json`
- `data/curriculum/grading-templates.json`

**Output:** `data/curriculum/cursus-with-grading.json`

---

#### `merge-all-planning-years.js`
Merges planning data across multiple academic years.

```bash
node scripts/curriculum-processing/merge-all-planning-years.js
```

**Purpose:** Combines separate yearly planning JSON files into a complete curriculum.

**Input:** Multiple planning JSON files (B1-B5, M1-M2)

**Output:** `data/curriculum/cursus-complete.json`

---

#### `parse-html-modules.js`
Parses module information from HTML documents.

```bash
node scripts/curriculum-processing/parse-html-modules.js
```

**Purpose:** Extracts module definitions, competencies, and requirements from HTML curriculum documents.

**Output:** `data/curriculum/cursus-from-html.json`

---

#### `parse-ics-cursus.js`
Parses ICS (calendar) files to extract curriculum schedules.

```bash
node scripts/curriculum-processing/parse-ics-cursus.js <input.ics>
```

**Purpose:** Converts ICS calendar files into structured curriculum planning data.

**Output:** JSON formatted curriculum with session schedules

---

#### `parse-planning-json.js`
Processes and validates curriculum planning JSON files.

```bash
node scripts/curriculum-processing/parse-planning-json.js <input.json>
```

**Purpose:** Validates and normalizes planning JSON structure.

**Output:** Validated and formatted curriculum JSON

---

#### `split-cursus-bachelor-master.js`
Splits combined curriculum into Bachelor and Master programs.

```bash
node scripts/curriculum-processing/split-cursus-bachelor-master.js
```

**Purpose:** Separates unified curriculum data into Bachelor (B1-B5) and Master (M1-M2) programs.

**Input:** `data/curriculum/cursus-complete.json`

**Output:**
- `data/curriculum/bachelor-curriculum.json`
- `data/curriculum/master-curriculum.json`

---

## Data Migration Scripts

Located in `data-migration/`

Python scripts for database operations and data validation.

### Available Scripts

#### `analyze_students.py`
Analyzes student data for statistics and anomalies.

```bash
python scripts/data-migration/analyze_students.py
```

**Purpose:** Generates reports on student demographics, enrollment trends, and data quality issues.

---

#### `check_imported_students.py`
Validates imported student data against schema.

```bash
python scripts/data-migration/check_imported_students.py
```

**Purpose:** Checks for data integrity issues after student imports.

---

#### `convert_students.py`
Converts student data between different formats.

```bash
python scripts/data-migration/convert_students.py <input.csv> <output.json>
```

**Purpose:** Transforms student data from CSV to JSON format compatible with the database.

---

#### `import_validation_report.py`
Generates detailed validation reports for imports.

```bash
python scripts/data-migration/import_validation_report.py
```

**Purpose:** Creates comprehensive validation reports showing import success/failure rates and error details.

---

## Deployment Scripts

Located in `deployment/`

Shell scripts for deployment automation.

### Available Scripts

#### `generate-secrets.sh`
Generates secure random secrets for production deployment.

```bash
bash scripts/deployment/generate-secrets.sh
```

**Purpose:** Creates cryptographically secure secrets for:
- JWT tokens
- Database passwords
- API keys
- Session secrets

**Output:** Displays secrets to stdout (pipe to file or copy to .env)

**Usage:**
```bash
# Generate and save to file
bash scripts/deployment/generate-secrets.sh > secrets.txt

# Generate specific secret type
bash scripts/deployment/generate-secrets.sh --jwt
```

---

## Usage Guidelines

### Prerequisites

**Node.js scripts:**
- Node.js 18+
- Dependencies installed (`npm install` in root directory)

**Python scripts:**
- Python 3.8+
- Install dependencies: `pip install -r requirements.txt`

### Running Scripts

1. **Always run from repository root:**
   ```bash
   # Good
   node scripts/curriculum-processing/parse-html-modules.js

   # Bad (may cause path issues)
   cd scripts/curriculum-processing
   node parse-html-modules.js
   ```

2. **Check script requirements first:**
   - Read script header comments
   - Ensure input files exist
   - Check output directory permissions

3. **Backup data before transformations:**
   ```bash
   cp -r data data-backup-$(date +%Y%m%d)
   ```

### Best Practices

1. **Test on sample data first**
   - Use small datasets for initial testing
   - Validate output format before full processing

2. **Log script execution**
   ```bash
   node scripts/curriculum-processing/merge-all-planning-years.js 2>&1 | tee logs/merge-$(date +%Y%m%d).log
   ```

3. **Version control changes**
   - Commit generated data files separately
   - Include commit message explaining transformation

## Adding New Scripts

When adding a new script:

1. **Choose appropriate subdirectory:**
   - Curriculum processing → `curriculum-processing/`
   - Database operations → `data-migration/`
   - Deployment automation → `deployment/`

2. **Follow naming convention:**
   - Use kebab-case: `my-new-script.js`
   - Be descriptive: `parse-student-grades.py` not `script2.py`

3. **Add documentation:**
   - Include header comment with purpose, usage, and author
   - Update this README with script description
   - Document required environment variables

4. **Example header:**
   ```javascript
   /**
    * Script: my-new-script.js
    * Purpose: Brief description of what it does
    * Usage: node scripts/category/my-new-script.js [options]
    * Input: data/input-file.json
    * Output: data/output-file.json
    * Author: Your Name
    * Date: 2026-01-26
    */
   ```

## Troubleshooting

### Common Issues

**Script can't find input file:**
```bash
# Check current directory
pwd

# Should be in repository root
cd /path/to/epitech-school-app

# Then run script
node scripts/curriculum-processing/script-name.js
```

**Permission denied:**
```bash
# Make script executable
chmod +x scripts/deployment/generate-secrets.sh
```

**Python module not found:**
```bash
# Install dependencies
pip install -r requirements.txt

# Or use virtual environment
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Node dependencies missing:**
```bash
# Install all dependencies
npm install

# Or specific dependency
npm install some-package
```

## Related Documentation

- [Data Directory README](../data/README.md)
- [Development Guide](../docs/DEVELOPMENT.md)
- [Deployment Guide](../docs/deployment/DEPLOYMENT.md)
