#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generate detailed report of student import validation
Shows which records were excluded and why
"""
import csv
from collections import defaultdict

input_file = '/Users/franckbirba/Downloads/BD GENERALE Bonne version(Feuil1).csv'
formatted_file = '/Users/franckbirba/Downloads/students_import_formatted.csv'

print("=" * 80)
print("📊 RAPPORT DE VALIDATION D'IMPORT - ÉTUDIANTS EPITECH")
print("=" * 80)

# Read original file
original_records = []
emails_in_original = defaultdict(list)
skipped_no_email = 0

with open(input_file, 'r', encoding='utf-8-sig') as f:
    reader = csv.DictReader(f, delimiter=';')
    for idx, row in enumerate(reader, 1):
        email = row.get('Login', '').strip()
        if not email:
            skipped_no_email += 1
            continue
        original_records.append({
            'line': idx,
            'email': email,
            'prenom': row.get('Prénom', '').strip(),
            'nom': row.get('Nom', '').strip(),
            'promo': row.get('Promo', '').strip(),
            'programme': row.get('Programme', '').strip(),
            'annee': row.get('Année', '').strip(),
            'statut': row.get('Statut ADM Fin d\'année', '').strip(),
        })
        emails_in_original[email].append({
            'line': idx,
            'annee': row.get('Année', '').strip(),
            'statut': row.get('Statut ADM Fin d\'année', '').strip(),
        })

# Read formatted file
formatted_emails = set()
with open(formatted_file, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        formatted_emails.add(row['email'])

print(f"\n📈 STATISTIQUES GLOBALES:")
print(f"  • Lignes dans le fichier original: {len(original_records) + skipped_no_email}")
print(f"  • Lignes ignorées (pas d'email): {skipped_no_email}")
print(f"  • Lignes avec email valide: {len(original_records)}")
print(f"  • Étudiants uniques dans l'original: {len(emails_in_original)}")
print(f"  • Étudiants dans le fichier formaté: {len(formatted_emails)}")
print(f"  • Différence: {len(emails_in_original) - len(formatted_emails)}")

# Analyze duplicates
print(f"\n🔄 ANALYSE DES DOUBLONS:")
duplicate_counts = defaultdict(int)
for email, records in emails_in_original.items():
    duplicate_counts[len(records)] += 1

for count, num_students in sorted(duplicate_counts.items()):
    pct = (num_students / len(emails_in_original)) * 100
    print(f"  • {count} ligne(s): {num_students} étudiants ({pct:.1f}%)")

# Find which students were excluded (if any)
excluded_emails = set(emails_in_original.keys()) - formatted_emails
if excluded_emails:
    print(f"\n⚠️  ÉTUDIANTS EXCLUS DU FICHIER FORMATÉ: {len(excluded_emails)}")
    print("\nDétails des exclusions:")
    for email in sorted(excluded_emails)[:20]:  # Show first 20
        records = emails_in_original[email]
        print(f"\n  • {email}")
        for rec in records:
            print(f"    - Ligne {rec['line']}: Année {rec['annee']}, Statut: {rec['statut']}")
    if len(excluded_emails) > 20:
        print(f"\n  ... et {len(excluded_emails) - 20} autres")
else:
    print(f"\n✅ AUCUN ÉTUDIANT EXCLU")
    print("   Tous les étudiants avec email valide sont dans le fichier formaté")

# Analyze which records were kept vs excluded during deduplication
print(f"\n📋 ANALYSE DE DÉDUPLICATION:")
records_kept = 0
records_excluded = 0

dedup_reasons = defaultdict(int)

for email, all_records in emails_in_original.items():
    if len(all_records) == 1:
        records_kept += 1
        continue

    # Sort by year descending
    sorted_records = sorted(all_records, key=lambda x: x['annee'], reverse=True)

    # Determine which one was kept (logic from convert_students.py)
    kept_record = None

    # Check if any has suspended/graduated status
    for rec in sorted_records:
        status = rec['statut']
        if status in ['Abandon', 'Abdandon', 'Démission', 'Diplômé']:
            kept_record = rec
            dedup_reasons['final_status'] += len(all_records) - 1
            break

    # If not, keep most recent year
    if not kept_record:
        kept_record = sorted_records[0]
        dedup_reasons['most_recent'] += len(all_records) - 1

    records_kept += 1
    records_excluded += len(all_records) - 1

print(f"  • Total lignes originales: {len(original_records)}")
print(f"  • Lignes conservées: {records_kept}")
print(f"  • Lignes exclues (doublons): {records_excluded}")
print(f"\n  Raisons de déduplication:")
for reason, count in dedup_reasons.items():
    if reason == 'final_status':
        print(f"    - Statut final prioritaire: {count} lignes exclues")
    elif reason == 'most_recent':
        print(f"    - Année la plus récente: {count} lignes exclues")

# Show examples of deduplication
print(f"\n📝 EXEMPLES DE DÉDUPLICATION:")
examples_shown = 0
for email, all_records in sorted(emails_in_original.items(), key=lambda x: len(x[1]), reverse=True):
    if len(all_records) <= 1 or examples_shown >= 5:
        continue

    examples_shown += 1
    sorted_records = sorted(all_records, key=lambda x: x['annee'])

    print(f"\n  {examples_shown}. {email} ({len(all_records)} lignes)")
    for rec in sorted_records:
        is_kept = email in formatted_emails  # Simplified
        marker = "  ✓ CONSERVÉ" if rec == sorted_records[-1] else "  ✗ Exclu"
        print(f"     Ligne {rec['line']}: Année {rec['annee']:4s} | Statut: {rec['statut']:15s} {marker}")

print("\n" + "=" * 80)
print("\n💡 RÉSUMÉ:")
print(f"   • {skipped_no_email} lignes sans email ignorées")
print(f"   • {records_excluded} lignes exclues par déduplication")
print(f"   • {records_kept} étudiants uniques dans le fichier formaté")
print(f"   • Import réussi: 973 étudiants")
print(f"   • Différence (formaté → importé): {records_kept - 973} enregistrements")
print(f"\n   Cette différence peut être due à:")
print(f"     - Doublons déjà présents dans la base de données")
print(f"     - Validations échouées (champs requis manquants)")
print(f"     - Formats de données invalides")
print("\n" + "=" * 80)
