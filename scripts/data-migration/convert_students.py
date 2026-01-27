#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Convert Epitech student database to import format
"""
import csv
from datetime import datetime

# Mapping de statuts
STATUS_MAPPING = {
    'Inscrit': 'active',
    'Abdandon': 'suspended',
    'Abandon': 'suspended',
    'Démission': 'suspended',
    'Diplômé': 'graduated',
}

def parse_date(date_str):
    """Convert DD/MM/YYYY to YYYY-MM-DD"""
    if not date_str or date_str == 'N/A':
        return ''
    try:
        # Remove time part if exists (e.g., "15/02/2019 00:00")
        date_str = date_str.split(' ')[0]
        # Try DD/MM/YYYY format
        parts = date_str.split('/')
        if len(parts) == 3:
            day = parts[0].zfill(2)
            month = parts[1].zfill(2)
            year = parts[2]
            # Handle year format
            if len(year) == 2:
                year = '20' + year
            return f"{year}-{month}-{day}"
    except:
        pass
    return ''

def clean_phone(phone):
    """Clean phone number"""
    if not phone or phone == 'N/A':
        return ''
    # Remove spaces and keep only digits
    phone = ''.join(c for c in phone if c.isdigit())
    return phone if len(phone) >= 8 else ''

def map_status(status):
    """Map French status to English"""
    return STATUS_MAPPING.get(status, 'active')

def map_gender(civilite):
    """Map Civilité to gender"""
    if civilite == 'M':
        return 'M'
    elif civilite == 'F':
        return 'F'
    return 'Other'

input_file = '/Users/franckbirba/Downloads/BD GENERALE Bonne version(Feuil1).csv'
output_file = '/Users/franckbirba/Downloads/students_import_formatted.csv'

# Read source file and deduplicate by student
with open(input_file, 'r', encoding='utf-8-sig') as f:
    reader = csv.DictReader(f, delimiter=';')

    # Dictionary to store students by email (keep most recent record)
    students = {}

    for row in reader:
        # Skip if no login
        email = row.get('Login', '').strip()
        if not email:
            continue

        student_id = email.split('@')[0]

        # Extract promotion - use Promo field (target graduation year)
        promo = row.get('Promo', '').strip()
        if not promo:
            promo = row.get('Année', '2023')  # Fallback to year

        # Map status - use the most recent status
        status = map_status(row.get('Statut ADM Fin d\'année', 'Inscrit'))

        # Get the year for this record
        year = row.get('Année', '').strip()

        # Build student record
        student_data = {
            'studentId': student_id,
            'firstName': row.get('Prénom', '').strip(),
            'lastName': row.get('Nom', '').strip(),
            'email': email,
            'phone': clean_phone(row.get('Tel Port', '')),
            'dateOfBirth': parse_date(row.get('Date de naissance', '')),
            'gender': map_gender(row.get('Civilité', '')),
            'promotionId': promo,
            'enrollmentDate': parse_date(row.get('Date de création', '')),
            'status': status,
            'address': row.get('Adresse1', '').strip(),
            'city': row.get('Ville', '').strip(),
            'country': row.get('Pays', '').strip(),
            'year': year,  # Track the year to keep most recent
        }

        # If student doesn't exist or this record is more recent, update
        if email not in students:
            students[email] = student_data
        else:
            # Compare years and keep the most recent
            # If current status is suspended/graduated, keep it
            if status in ['suspended', 'graduated']:
                students[email] = student_data
            # Otherwise keep the record with the latest year
            elif year > students[email].get('year', ''):
                students[email] = student_data

    # Convert to list and remove the 'year' field
    output_rows = []
    for student in students.values():
        del student['year']
        output_rows.append(student)

# Write output file
with open(output_file, 'w', encoding='utf-8', newline='') as f:
    fieldnames = ['studentId', 'firstName', 'lastName', 'email', 'phone',
                  'dateOfBirth', 'gender', 'promotionId', 'enrollmentDate',
                  'status', 'address', 'city', 'country']
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(output_rows)

print(f"✅ Conversion terminée!")
print(f"📊 {len(output_rows)} étudiants convertis")
print(f"📁 Fichier de sortie: {output_file}")
