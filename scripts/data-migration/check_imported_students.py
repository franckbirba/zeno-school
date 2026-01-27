#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Check which students from formatted CSV were actually imported to database
"""
import csv
import requests
from collections import defaultdict

formatted_file = '/Users/franckbirba/Downloads/students_import_formatted.csv'
api_url = 'http://localhost:3001/api/students'

print("=" * 80)
print("🔍 VÉRIFICATION DES ÉTUDIANTS IMPORTÉS DANS LA BASE DE DONNÉES")
print("=" * 80)

# Read formatted CSV
formatted_students = {}
with open(formatted_file, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        formatted_students[row['email']] = {
            'studentId': row['studentId'],
            'firstName': row['firstName'],
            'lastName': row['lastName'],
            'promotionId': row['promotionId'],
            'status': row['status'],
            'phone': row['phone'],
            'dateOfBirth': row['dateOfBirth'],
        }

print(f"\n📊 Étudiants dans le fichier formaté: {len(formatted_students)}")

# Fetch students from API
try:
    print(f"\n🔄 Récupération des étudiants depuis l'API...")
    response = requests.get(api_url, timeout=10)

    if response.status_code != 200:
        print(f"❌ Erreur API: Status {response.status_code}")
        print(f"   Message: {response.text}")
        exit(1)

    db_students = response.json()
    db_emails = {student['email']: student for student in db_students}

    print(f"✅ Étudiants dans la base de données: {len(db_emails)}")

except requests.exceptions.ConnectionError:
    print("❌ Impossible de se connecter à l'API (http://localhost:3001)")
    print("   Assurez-vous que le serveur est démarré (npm start)")
    exit(1)
except Exception as e:
    print(f"❌ Erreur: {e}")
    exit(1)

# Find students that were NOT imported
not_imported = set(formatted_students.keys()) - set(db_emails.keys())
imported = set(formatted_students.keys()) & set(db_emails.keys())

print(f"\n📈 RÉSULTATS:")
print(f"  • Fichier formaté: {len(formatted_students)} étudiants")
print(f"  • Base de données: {len(db_emails)} étudiants")
print(f"  • Importés avec succès: {len(imported)}")
print(f"  • NON importés: {len(not_imported)}")

if not_imported:
    print(f"\n⚠️  ÉTUDIANTS NON IMPORTÉS ({len(not_imported)}):")
    print("\nAnalyse des raisons possibles:\n")

    # Analyze reasons for non-import
    missing_fields = defaultdict(int)
    empty_fields = defaultdict(list)

    for email in sorted(not_imported)[:50]:  # Show first 50
        student = formatted_students[email]
        issues = []

        # Check for missing/empty required fields
        if not student['studentId']:
            missing_fields['studentId'] += 1
            issues.append("studentId vide")
        if not student['firstName']:
            missing_fields['firstName'] += 1
            issues.append("prénom vide")
        if not student['lastName']:
            missing_fields['lastName'] += 1
            issues.append("nom vide")
        if not email:
            missing_fields['email'] += 1
            issues.append("email vide")
        if not student['promotionId']:
            missing_fields['promotionId'] += 1
            issues.append("promotionId vide")

        # Check for invalid data formats
        if student['dateOfBirth'] and len(student['dateOfBirth']) != 10:
            issues.append(f"date naissance invalide ({student['dateOfBirth']})")

        if issues:
            empty_fields[', '.join(issues)].append(email)

    # Show statistics
    if missing_fields:
        print("  📋 Champs manquants/vides:")
        for field, count in missing_fields.items():
            print(f"     • {field}: {count} étudiants")

    # Show examples grouped by issue
    print(f"\n  📝 Exemples d'étudiants non importés:\n")

    count = 0
    for email in sorted(not_imported)[:30]:
        if count >= 30:
            break
        count += 1
        student = formatted_students[email]
        print(f"  {count}. {email}")
        print(f"     - ID: {student['studentId'] or 'VIDE'}")
        print(f"     - Nom: {student['firstName']} {student['lastName']}")
        print(f"     - Promo: {student['promotionId'] or 'VIDE'}")
        print(f"     - Statut: {student['status']}")
        print(f"     - Tel: {student['phone'] or 'vide'}")
        print(f"     - Date naissance: {student['dateOfBirth'] or 'vide'}")
        print()

    if len(not_imported) > 30:
        print(f"  ... et {len(not_imported) - 30} autres")

    # Save full list to file
    output_file = '/Users/franckbirba/Downloads/students_not_imported.csv'
    with open(output_file, 'w', encoding='utf-8', newline='') as f:
        fieldnames = ['email', 'studentId', 'firstName', 'lastName', 'promotionId', 'status', 'phone', 'dateOfBirth']
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for email in sorted(not_imported):
            student = formatted_students[email]
            writer.writerow({
                'email': email,
                'studentId': student['studentId'],
                'firstName': student['firstName'],
                'lastName': student['lastName'],
                'promotionId': student['promotionId'],
                'status': student['status'],
                'phone': student['phone'],
                'dateOfBirth': student['dateOfBirth'],
            })

    print(f"\n💾 Liste complète sauvegardée dans: {output_file}")

else:
    print("\n✅ TOUS LES ÉTUDIANTS DU FICHIER FORMATÉ ONT ÉTÉ IMPORTÉS!")

print("\n" + "=" * 80)
