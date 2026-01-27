#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Analyze student database structure
"""
import csv
from collections import Counter, defaultdict

input_file = '/Users/franckbirba/Downloads/BD GENERALE Bonne version(Feuil1).csv'

with open(input_file, 'r', encoding='utf-8-sig') as f:
    reader = csv.DictReader(f, delimiter=';')

    students_by_email = defaultdict(list)
    programs = Counter()
    promotions = Counter()
    statuses = Counter()
    years = Counter()

    total_rows = 0

    for row in reader:
        total_rows += 1
        email = row.get('Login', '').strip()
        if not email:
            continue

        # Group by student
        students_by_email[email].append(row)

        # Count programs
        program = row.get('Programme', '').strip()
        if program:
            programs[program] += 1

        # Count promotions
        promo = row.get('Promo', '').strip()
        if promo:
            promotions[promo] += 1

        # Count statuses
        status = row.get('Statut ADM Fin d\'année', '').strip()
        if status:
            statuses[status] += 1

        # Count years
        year = row.get('Année', '').strip()
        if year:
            years[year] += 1

print("=" * 60)
print("📊 ANALYSE DE LA BASE DE DONNÉES ÉTUDIANTS")
print("=" * 60)

print(f"\n📈 STATISTIQUES GLOBALES:")
print(f"  • Total de lignes: {total_rows}")
print(f"  • Étudiants uniques: {len(students_by_email)}")
print(f"  • Moyenne lignes/étudiant: {total_rows / len(students_by_email):.2f}")

print(f"\n📚 RÉPARTITION PAR PROGRAMME:")
for program, count in programs.most_common():
    pct = (count / total_rows) * 100
    print(f"  • {program}: {count} lignes ({pct:.1f}%)")

print(f"\n🎓 RÉPARTITION PAR PROMOTION:")
for promo, count in sorted(promotions.items()):
    pct = (count / total_rows) * 100
    print(f"  • Promo {promo}: {count} lignes ({pct:.1f}%)")

print(f"\n📊 STATUTS:")
for status, count in statuses.most_common():
    pct = (count / total_rows) * 100
    print(f"  • {status}: {count} lignes ({pct:.1f}%)")

print(f"\n📅 ANNÉES ACADÉMIQUES:")
for year, count in sorted(years.items()):
    pct = (count / total_rows) * 100
    print(f"  • {year}: {count} lignes ({pct:.1f}%)")

# Analyse des étudiants avec plusieurs lignes
lines_per_student = Counter([len(records) for records in students_by_email.values()])
print(f"\n📋 DISTRIBUTION LIGNES PAR ÉTUDIANT:")
for num_lines, count in sorted(lines_per_student.items()):
    pct = (count / len(students_by_email)) * 100
    print(f"  • {num_lines} ligne(s): {count} étudiants ({pct:.1f}%)")

# Quelques exemples d'étudiants avec beaucoup de lignes
print(f"\n🔍 EXEMPLES D'ÉTUDIANTS (avec le + de lignes):")
top_students = sorted(students_by_email.items(), key=lambda x: len(x[1]), reverse=True)[:5]
for email, records in top_students:
    promo = records[0].get('Promo', 'N/A')
    program = records[0].get('Programme', 'N/A')
    years_list = [r.get('Année', '') for r in records]
    print(f"  • {email}")
    print(f"    - Promo: {promo} | Programme: {program}")
    print(f"    - {len(records)} lignes: années {', '.join(years_list)}")

print("\n" + "=" * 60)
