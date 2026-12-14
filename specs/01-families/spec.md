# Spec: Families

- Feature: 01 Families
- Status: Draft

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the Karachi welfare desk currently use a paper register and WhatsApp, which allows the same family to register and collect ration more than once. This feature lets volunteers register families with validated details, check their eligibility based on income per person, and display them safely without exposing full CNIC numbers.

## 2. User stories
As a volunteer, I want to register a family with their head's name, CNIC, phone, area, member count, and monthly income, so that we have an accurate record of families seeking ration.
As a volunteer, I want the system to calculate whether a family is eligible, needs supervisor review, or is not eligible, so that ration is given fairly according to the desk's rules.
As a volunteer, I want CNIC numbers masked on screen, so that families' personal identification numbers stay private.

## 3. Rules
R1: Every family must have the name of the head of the family.
R2: The CNIC must follow the format `XXXXX-XXXXXXX-X` (5 digits, a dash, 7 digits, a dash, 1 digit), for example `42101-1234567-1`.
R3: The phone number must be exactly 11 digits and start with `03`, for example `03001234567`.
R4: The area must be one of the 5 supported Karachi areas: `Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, or `Malir`.
R5: The number of family members must be a whole number from 1 to 20 (inclusive).
R6: The monthly income of the whole family must be a whole number of rupees.
R7: A CNIC cannot be registered more than once.
R8: Eligibility is decided by monthly income per person (monthly income divided by family members):
Up to Rs 8,000 per person: **eligible**
More than Rs 8,000 and up to Rs 12,000 per person: **review** (a supervisor must check; no ration yet)
More than Rs 12,000 per person: **not eligible**
R9: Never show the full CNIC on screen; always mask the middle 7 digits like `42101-*******-1`.
R10: If any input or rule fails, save nothing and show a clear error message.

## 4. Acceptance criteria
R1-a: Given valid details with head name "Tariq Mahmood", when the volunteer registers the family, then the family is saved.
R1-b: Given an empty head name `""` (or spaces only `"   "`), when the volunteer registers the family, then it is refused with a clear message.
R2-a: Given CNIC `42101-1234567-1` (5 digits, dash, 7 digits, dash, 1 digit), when the volunteer registers the family, then it is accepted.
R2-b: Given CNIC `4210-1234567-1` (4 digits in the first group, just below 5), when the volunteer registers the family, then it is refused with a clear message.
R2-c: Given CNIC `421012-1234567-1` (6 digits in the first group, just above 5) or `42101-123456-1` (6 digits in the middle group) or `42101-12345678-1` (8 digits in the middle group) or `4210112345671` (missing dashes), when the volunteer registers the family, then it is refused with a clear message.
R3-a: Given phone `03001234567` (11 digits starting with `03`), when the volunteer registers the family, then it is accepted.
R3-b: Given phone `0300123456` (10 digits, just below 11), when the volunteer registers the family, then it is refused with a clear message.
R3-c: Given phone `030012345678` (12 digits, just above 11), when the volunteer registers the family, then it is refused with a clear message.
R3-d: Given phone `02001234567` (11 digits not starting with `03`), when the volunteer registers the family, then it is refused with a clear message.
R4-a: Given area `Orangi` (one of the 5 allowed areas), when the volunteer registers the family, then it is accepted.
R4-b: Given area `Gulshan` (not in the 5 allowed areas), when the volunteer registers the family, then it is refused with a clear message.
R5-a: Given family members `1` (at the lower limit), when the volunteer registers the family, then it is accepted.
R5-b: Given family members `0` (just below the lower limit), when the volunteer registers the family, then it is refused with a clear message.
R5-c: Given family members `20` (at the upper limit), when the volunteer registers the family, then it is accepted.
R5-d: Given family members `21` (just above the upper limit), when the volunteer registers the family, then it is refused with a clear message.
R5-e: Given family members `4.5` (not a whole number), when the volunteer registers the family, then it is refused with a clear message.
R6-a: Given monthly income `24000` (a whole number), when the volunteer registers the family, then it is accepted.
R6-b: Given monthly income `-1` (negative) or `24000.5` (not a whole number), when the volunteer registers the family, then it is refused with a clear message.
R7-a: Given a family with CNIC `42101-1234567-1` is already registered, when the volunteer tries to register another family with CNIC `42101-1234567-1`, then it is refused with a clear message.
R8-a: Given monthly income `31996` and `4` members (Rs 7,999 per person, just below Rs 8,000), when the family is registered, then status is **eligible**.
R8-b: Given monthly income `32000` and `4` members (Rs 8,000 per person, at the Rs 8,000 limit), when the family is registered, then status is **eligible**.
R8-c: Given monthly income `32004` and `4` members (Rs 8,001 per person, just above Rs 8,000), when the family is registered, then status is **review**.
R8-d: Given monthly income `47996` and `4` members (Rs 11,999 per person, just below Rs 12,000), when the family is registered, then status is **review**.
R8-e: Given monthly income `48000` and `4` members (Rs 12,000 per person, at the Rs 12,000 limit), when the family is registered, then status is **review**.
R8-f: Given monthly income `48004` and `4` members (Rs 12,001 per person, just above Rs 12,000), when the family is registered, then status is **not eligible**.
R9-a: Given a family is registered with CNIC `42101-1234567-1`, when the family is shown on screen, then the displayed CNIC is `42101-*******-1`.
R10-a: Given 2 families are already registered, when a volunteer submits a new family with an invalid phone `0300123`, then the registration is refused, a clear error message is shown, and the saved family count remains 2.

## 5. Edge cases
Leading or trailing spaces around inputs (such as head name, CNIC, or phone).
Phone number containing dashes or spaces (for example `0300-1234567`).
Non-numeric characters in CNIC, phone, members, or income.
Income divided by members resulting in a fraction (for example `24001 / 3 = 8000.33...`).
Monthly income of `0` rupees.

## 6. Not included
Deleting or editing registered families
SMS or WhatsApp messages
Printing

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can a family's monthly income be Rs 0, or must it be at least Rs 1? | Yes, 0 is allowed (a family with no income gets 0 per person and is eligible). Negative income is refused.|
| If income divided by members is not a whole number (for example Rs 24,001 / 3 = Rs 8,000.33), do we compare the exact amount or round it? | Compare the exact unrounded value (income / members). So 8000.33 is strictly greater than 8000 and goes to review.|
| For a **review** family ("a supervisor must check; no ration yet"), how does a supervisor later mark them as **eligible** or **not eligible** if editing families is not included in this version? | Changing a "review" family to "eligible" is NOT in this version (editing families is out of scope in the brief). They stay "review" and cannot receive ration.|
| Should leading/trailing spaces in text inputs (like name or CNIC) be trimmed automatically, or rejected as invalid? | Trim leading/trailing spaces on name. For cnic and phone, reject if they do not match the exact format (00000-0000000-0 and 03XXXXXXXXX).|
| Are there any length or character restrictions for the head of family's name (for example, minimum length or disallowing digits)? | Any non-empty string after trimming is valid (no special min/max length).|

## 8. Change log
v1 (2026-12-14): first version
