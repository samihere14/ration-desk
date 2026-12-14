# Spec: Families

- Feature: 01 Families
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Let volunteers register needy families at the welfare desk and immediately see whether each family is eligible, needs supervisor review, or is not eligible for monthly ration.

## 2. User stories
As a volunteer, I want to enter a family's details and income, so that the system checks their information and assigns the right eligibility status.
As a volunteer, I want to view the list of registered families with masked CNICs, so that I can verify records while keeping personal IDs private.

## 3. Rules
R1: Head of family name is required and must not be empty.
R2: CNIC must follow the exact format 00000-0000000-0 (5 digits, dash, 7 digits, dash, 1 digit).
R3: Phone number must be 11 digits and start with 03 (for example 03001234567).
R4: Area must be one of the 5 approved Karachi areas: Naya Nazimabad, Orangi, Korangi, Lyari, or Malir.
R5: Family members must be a whole number from 1 to 20.
R6: Monthly income of the whole family must be a whole number of rupees (0 or more).
R7: Duplicate CNICs are not allowed; the same CNIC cannot be registered twice.
R8: Eligibility is decided by monthly income per person (total monthly income divided by number of members):
Up to Rs 8,000 per person: eligible
More than Rs 8,000 and up to Rs 12,000 per person: review (a supervisor must check; no ration yet)
More than Rs 12,000 per person: not eligible
R9: Never show the full CNIC on screen. Mask the middle 7 digits like 42101-*******-1.
R10: If anything is invalid or a rule fails, save nothing and show a clear error message.

## 4. Acceptance criteria
R1-a: Given an empty or whitespace-only name "" or "   ", when registering a family, then it is refused with an error and nothing is saved.
R2-a: Given a valid CNIC "42101-1234567-1" and valid details, when registering a family, then it succeeds.
R2-b: Given a CNIC without dashes "4210112345671" or wrong digit count "4210-1234567-1", when registering, then it is refused and nothing is saved.
R2-c: Given a CNIC with wrong group lengths "42101-123456-1" or letters, when registering, then it is refused and nothing is saved.
R3-a: Given a 10-digit phone "0300123456", when registering, then it is refused and nothing is saved.
R3-b: Given an 11-digit phone not starting with 03 "02131234567", when registering, then it is refused and nothing is saved.
R3-c: Given a 12-digit phone "030012345678", when registering, then it is refused and nothing is saved.
R3-d: Given an 11-digit phone not starting with 03 "02131234567", when registering, then it is refused and nothing is saved.
R4-a: Given an unknown area "Gulshan", when registering, then it is refused and 
nothing is saved.
R4-b: Given an unsupported area "Gulshan", when registering, then it is refused and nothing is saved.
R5-a: Given members is 0 (just below lower limit), when registering, then it is refused and nothing is saved.
R5-b: Given members is 1 (at lower limit) and 2 (just above lower limit), when registering with valid details, then both succeed.
R5-c: Given members is 19 (just below upper limit) and 20 (at upper limit), when registering with valid details, then both succeed.
R5-d: Given members is 21 (just above upper limit) or 2.5 (not a whole number), when registering, then it is refused and nothing is saved.
R5-e: Given non-whole family members 4.5, when registering, then it is refused and nothing is saved.
R6-a: Given income is -1 (just below minimum) or 15000.50 (not a whole number), when registering, then it is refused and nothing is saved.
R6-b: Given income is 0 (at minimum) with 4 members, when registering, then it succeeds and status is eligible.
R7-a: Given CNIC "42101-1111111-1" is already registered, when registering another family with "42101-1111111-1", then it is refused and the existing family stays unchanged.
R8-a: Given 5 members and income 39,995 (Rs 7,999 per person, just below limit), when registered, then status is eligible.
R8-b: Given 5 members and income 40,000 (Rs 8,000 per person, at eligible limit), when registered, then status is eligible.
R8-c: Given 3 members and income 24,001 (Rs 8,000.33 per person, just above eligible limit), when registered, then status is review.
R8-d: Given 5 members and income 59,995 (Rs 11,999 per person, just below review limit), when registered, then status is review.
R8-e: Given 5 members and income 60,000 (Rs 12,000 per person, at review limit), when registered, then status is review.
R8-f: Given 3 members and income 36,001 (Rs 12,000.33 per person, just above review limit), when registered, then status is not eligible.
R9-a: Given CNIC "42101-1234567-1", when masked for display, then it appears as "42101-*******-1".
R10-a: Given a desk that already has 1 family saved, when a second registration fails validation, then the desk still contains only the first family.

## 5. Edge cases
Income of 0 rupees (unemployed family) divided by any valid member count equals 0, which is at or below Rs 8,000 and must be accepted as eligible.
Per-person income with decimals like 24,001 divided by 3 (8,000.33) is strictly more than Rs 8,000, so it must be marked review without rounding down.
Leading or trailing spaces on the head of family name are trimmed, whereas spaces inside or around CNIC and phone are rejected.
Looking up a CNIC that has not been registered returns no family record.

## 6. Not included
Editing or deleting registered families.
Supervisor approval workflow to change a review family to eligible.
Issuing ration packages or managing stock.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can a family's monthly income be Rs 0, or must it be at least Rs 1? | Yes, 0 is allowed and counts as eligible. Negative numbers are refused.|
| If income divided by members is not a whole number (for example Rs 24,001 / 3 = Rs 8,000.33), do we compare the exact amount or round it? ||
| For a **review** family ("a supervisor must check; no ration yet"), how does a supervisor later mark them as **eligible** or **not eligible** if editing families is not included in this version? ||
| Should leading/trailing spaces in text inputs (like name or CNIC) be trimmed automatically, or rejected as invalid? ||
| Are there any length or character restrictions for the head of family's name (for example, minimum length or disallowing digits)? ||

## 8. Change log
v1 (2026-12-14): first version
