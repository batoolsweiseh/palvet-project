# Database Updates

This folder contains SQL scripts for database schema changes.

## How to use
1.  **Pull changes:** When you pull new code, check this folder.
2.  **Run scripts:** Run any new `.sql` files in your local database that you haven't run yet.
3.  **Naming convention:** Number your files like `003_description.sql` so they are ordered correctly.

## History
- `001_add_user_id_to_emergency_reports.sql`: Links emergency reports to users.
- `002_fix_pets_age_weight_decimals.sql`: Allows decimal values for age and weight.
